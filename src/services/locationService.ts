import * as Location from 'expo-location';
import { Platform } from 'react-native';

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude?: number;
  speed?: number;
  heading?: number;
  timestamp: number;
}

export interface Geofence {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
  type: 'school' | 'pickup' | 'dropoff' | 'custom';
  isActive: boolean;
}

export interface LocationEvent {
  type: 'location_update' | 'geofence_enter' | 'geofence_exit' | 'speed_alert' | 'route_deviation';
  data: LocationData | Geofence | any;
  timestamp: number;
}

export interface RouteDeviation {
  expectedRoute: string;
  currentLocation: LocationData;
  deviationDistance: number;
  timestamp: number;
}

class LocationService {
  private locationSubscription: Location.LocationSubscription | null = null;
  private geofences: Geofence[] = [];
  private isTracking: boolean = false;
  private locationHistory: LocationData[] = [];
  private eventListeners: ((event: LocationEvent) => void)[] = [];
  private currentRoute: string | null = null;
  private expectedRoute: any = null;

  // Location tracking configuration
  private readonly LOCATION_ACCURACY = Location.Accuracy.High;
  private readonly LOCATION_DISTANCE_FILTER = 10; // meters
  private readonly LOCATION_INTERVAL = 10000; // 10 seconds
  private readonly MAX_HISTORY_SIZE = 1000;
  private readonly GEOFENCE_RADIUS = 100; // meters

  async initialize(): Promise<boolean> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.error('Location permission denied');
        return false;
      }

      // Enable background location updates
      if (Platform.OS === 'ios') {
        const backgroundStatus = await Location.requestBackgroundPermissionsAsync();
        if (backgroundStatus.status !== 'granted') {
          console.warn('Background location permission denied');
        }
      }

      // Configure location services
      await Location.setGoogleApiKey('YOUR_GOOGLE_MAPS_API_KEY'); // Replace with actual API key
      
      // Enable location services
      const isEnabled = await Location.hasServicesEnabledAsync();
      if (!isEnabled) {
        console.error('Location services are disabled');
        return false;
      }

      console.log('Location service initialized successfully');
      return true;
    } catch (error) {
      console.error('Error initializing location service:', error);
      return false;
    }
  }

  async getCurrentLocation(): Promise<LocationData | null> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: this.LOCATION_ACCURACY,
        timeInterval: 5000,
        distanceInterval: 5,
      });

      const locationData: LocationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        altitude: location.coords.altitude || undefined,
        speed: location.coords.speed || undefined,
        heading: location.coords.heading || undefined,
        timestamp: location.timestamp,
      };

      this.addToHistory(locationData);
      return locationData;
    } catch (error) {
      console.error('Error getting current location:', error);
      return null;
    }
  }

  async startLocationTracking(
    onLocationUpdate?: (location: LocationData) => void,
    onGeofenceEvent?: (event: LocationEvent) => void
  ): Promise<boolean> {
    if (this.isTracking) {
      console.warn('Location tracking is already active');
      return true;
    }

    try {
      this.locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: this.LOCATION_ACCURACY,
          timeInterval: this.LOCATION_INTERVAL,
          distanceInterval: this.LOCATION_DISTANCE_FILTER,
          showsBackgroundLocationIndicator: true,
        },
        (location) => {
          const locationData: LocationData = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            accuracy: location.coords.accuracy,
            altitude: location.coords.altitude || undefined,
            speed: location.coords.speed || undefined,
            heading: location.coords.heading || undefined,
            timestamp: location.timestamp,
          };

          this.addToHistory(locationData);
          this.checkGeofences(locationData);
          this.checkRouteDeviation(locationData);

          // Emit location update event
          this.emitEvent({
            type: 'location_update',
            data: locationData,
            timestamp: Date.now(),
          });

          onLocationUpdate?.(locationData);
        }
      );

      this.isTracking = true;
      console.log('Location tracking started');
      return true;
    } catch (error) {
      console.error('Error starting location tracking:', error);
      return false;
    }
  }

  stopLocationTracking(): void {
    if (this.locationSubscription) {
      this.locationSubscription.remove();
      this.locationSubscription = null;
    }
    this.isTracking = false;
    console.log('Location tracking stopped');
  }

  addGeofence(geofence: Geofence): void {
    const existingIndex = this.geofences.findIndex(g => g.id === geofence.id);
    if (existingIndex >= 0) {
      this.geofences[existingIndex] = geofence;
    } else {
      this.geofences.push(geofence);
    }
    console.log(`Geofence added: ${geofence.name}`);
  }

  removeGeofence(geofenceId: string): void {
    this.geofences = this.geofences.filter(g => g.id !== geofenceId);
    console.log(`Geofence removed: ${geofenceId}`);
  }

  setCurrentRoute(routeId: string, routeData?: any): void {
    this.currentRoute = routeId;
    this.expectedRoute = routeData;
    console.log(`Current route set: ${routeId}`);
  }

  private checkGeofences(location: LocationData): void {
    this.geofences.forEach(geofence => {
      if (!geofence.isActive) return;

      const distance = this.calculateDistance(
        location.latitude,
        location.longitude,
        geofence.latitude,
        geofence.longitude
      );

      const isInside = distance <= geofence.radius;
      const wasInside = this.isLocationInGeofence(location, geofence);

      if (isInside && !wasInside) {
        // Entered geofence
        this.emitEvent({
          type: 'geofence_enter',
          data: geofence,
          timestamp: Date.now(),
        });
      } else if (!isInside && wasInside) {
        // Exited geofence
        this.emitEvent({
          type: 'geofence_exit',
          data: geofence,
          timestamp: Date.now(),
        });
      }
    });
  }

  private checkRouteDeviation(location: LocationData): void {
    if (!this.expectedRoute || !this.currentRoute) return;

    // Check if current location deviates significantly from expected route
    const deviationDistance = this.calculateRouteDeviation(location, this.expectedRoute);
    
    if (deviationDistance > 200) { // 200 meters deviation threshold
      const deviation: RouteDeviation = {
        expectedRoute: this.currentRoute,
        currentLocation: location,
        deviationDistance,
        timestamp: Date.now(),
      };

      this.emitEvent({
        type: 'route_deviation',
        data: deviation,
        timestamp: Date.now(),
      });
    }
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  private isLocationInGeofence(location: LocationData, geofence: Geofence): boolean {
    const distance = this.calculateDistance(
      location.latitude,
      location.longitude,
      geofence.latitude,
      geofence.longitude
    );
    return distance <= geofence.radius;
  }

  private calculateRouteDeviation(location: LocationData, route: any): number {
    // Simplified route deviation calculation
    // In a real implementation, this would check against the actual route path
    if (!route.stops || route.stops.length === 0) return 0;

    let minDistance = Infinity;
    route.stops.forEach((stop: any) => {
      const distance = this.calculateDistance(
        location.latitude,
        location.longitude,
        stop.lat,
        stop.lng
      );
      if (distance < minDistance) {
        minDistance = distance;
      }
    });

    return minDistance;
  }

  private addToHistory(location: LocationData): void {
    this.locationHistory.push(location);
    
    // Keep only the last MAX_HISTORY_SIZE locations
    if (this.locationHistory.length > this.MAX_HISTORY_SIZE) {
      this.locationHistory = this.locationHistory.slice(-this.MAX_HISTORY_SIZE);
    }
  }

  addEventListener(listener: (event: LocationEvent) => void): void {
    this.eventListeners.push(listener);
  }

  removeEventListener(listener: (event: LocationEvent) => void): void {
    this.eventListeners = this.eventListeners.filter(l => l !== listener);
  }

  private emitEvent(event: LocationEvent): void {
    this.eventListeners.forEach(listener => {
      try {
        listener(event);
      } catch (error) {
        console.error('Error in location event listener:', error);
      }
    });
  }

  getLocationHistory(): LocationData[] {
    return [...this.locationHistory];
  }

  getGeofences(): Geofence[] {
    return [...this.geofences];
  }

  isTrackingActive(): boolean {
    return this.isTracking;
  }

  async getAddressFromCoordinates(latitude: number, longitude: number): Promise<string> {
    try {
      const result = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (result.length > 0) {
        const address = result[0];
        return [
          address.street,
          address.district,
          address.city,
          address.region,
        ].filter(Boolean).join(', ');
      }

      return 'Unknown location';
    } catch (error) {
      console.error('Error getting address:', error);
      return 'Unknown location';
    }
  }

  async getCoordinatesFromAddress(address: string): Promise<{ latitude: number; longitude: number } | null> {
    try {
      const result = await Location.geocodeAsync(address);
      
      if (result.length > 0) {
        return {
          latitude: result[0].latitude,
          longitude: result[0].longitude,
        };
      }

      return null;
    } catch (error) {
      console.error('Error getting coordinates:', error);
      return null;
    }
  }

  // Utility methods for route optimization
  calculateETA(from: LocationData, to: { latitude: number; longitude: number }, speed: number = 30): number {
    const distance = this.calculateDistance(from.latitude, from.longitude, to.latitude, to.longitude);
    const timeInSeconds = distance / (speed * 1000 / 3600); // Convert speed from km/h to m/s
    return Math.round(timeInSeconds / 60); // Return in minutes
  }

  calculateRouteDistance(route: any): number {
    if (!route.stops || route.stops.length < 2) return 0;

    let totalDistance = 0;
    for (let i = 0; i < route.stops.length - 1; i++) {
      const current = route.stops[i];
      const next = route.stops[i + 1];
      totalDistance += this.calculateDistance(current.lat, current.lng, next.lat, next.lng);
    }

    return totalDistance;
  }
}

export const locationService = new LocationService();
