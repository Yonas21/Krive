import * as Location from 'expo-location';
import { Platform } from 'react-native';

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  heading?: number;
  speed?: number;
}

export interface Geofence {
  id: string;
  latitude: number;
  longitude: number;
  radius: number; // in meters
  name: string;
  type: 'pickup' | 'dropoff' | 'school' | 'home';
}

export interface GeofenceEvent {
  geofenceId: string;
  type: 'enter' | 'exit';
  timestamp: number;
  location: LocationData;
}

export class LocationService {
  private static instance: LocationService;
  private locationSubscription: Location.LocationSubscription | null = null;
  private geofences: Geofence[] = [];
  private isTracking = false;
  private lastLocation: LocationData | null = null;
  private onLocationUpdate: ((location: LocationData) => void) | null = null;
  private onGeofenceEvent: ((event: GeofenceEvent) => void) | null = null;

  private constructor() {}

  static getInstance(): LocationService {
    if (!LocationService.instance) {
      LocationService.instance = new LocationService();
    }
    return LocationService.instance;
  }

  async initialize(): Promise<boolean> {
    try {
      // Request permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        console.error('Location permission denied');
        return false;
      }

      // Request background permissions for iOS
      if (Platform.OS === 'ios') {
        const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
        if (backgroundStatus !== 'granted') {
          console.warn('Background location permission denied');
        }
      }

      return true;
    } catch (error) {
      console.error('Error initializing location service:', error);
      return false;
    }
  }

  async startLocationTracking(
    onLocationUpdate?: (location: LocationData) => void,
    onGeofenceEvent?: (event: GeofenceEvent) => void
  ): Promise<void> {
    if (this.isTracking) {
      return;
    }

    try {
      this.onLocationUpdate = onLocationUpdate || null;
      this.onGeofenceEvent = onGeofenceEvent || null;

      // Get current location first
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      this.lastLocation = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        accuracy: currentLocation.coords.accuracy || 0,
        timestamp: currentLocation.timestamp,
        heading: currentLocation.coords.heading || undefined,
        speed: currentLocation.coords.speed || undefined,
      };

      // Start location updates
      this.locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 10000, // Update every 10 seconds
          distanceInterval: 10, // Update every 10 meters
        },
        (location) => {
          const locationData: LocationData = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            accuracy: location.coords.accuracy || 0,
            timestamp: location.timestamp,
            heading: location.coords.heading || undefined,
            speed: location.coords.speed || undefined,
          };

          this.lastLocation = locationData;
          this.onLocationUpdate?.(locationData);
          this.checkGeofences(locationData);
        }
      );

      this.isTracking = true;
    } catch (error) {
      console.error('Error starting location tracking:', error);
    }
  }

  stopLocationTracking(): void {
    if (this.locationSubscription) {
      this.locationSubscription.remove();
      this.locationSubscription = null;
    }
    this.isTracking = false;
    this.onLocationUpdate = null;
    this.onGeofenceEvent = null;
  }

  async getCurrentLocation(): Promise<LocationData | null> {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy || 0,
        timestamp: location.timestamp,
        heading: location.coords.heading || undefined,
        speed: location.coords.speed || undefined,
      };
    } catch (error) {
      console.error('Error getting current location:', error);
      return null;
    }
  }

  addGeofence(geofence: Geofence): void {
    this.geofences.push(geofence);
  }

  removeGeofence(geofenceId: string): void {
    this.geofences = this.geofences.filter(g => g.id !== geofenceId);
  }

  clearGeofences(): void {
    this.geofences = [];
  }

  private checkGeofences(location: LocationData): void {
    this.geofences.forEach(geofence => {
      const distance = this.calculateDistance(
        location.latitude,
        location.longitude,
        geofence.latitude,
        geofence.longitude
      );

      // Check if user entered or exited the geofence
      const wasInside = this.isLocationInsideGeofence(this.lastLocation, geofence);
      const isInside = distance <= geofence.radius;

      if (!wasInside && isInside) {
        // Entered geofence
        this.onGeofenceEvent?.({
          geofenceId: geofence.id,
          type: 'enter',
          timestamp: Date.now(),
          location,
        });
      } else if (wasInside && !isInside) {
        // Exited geofence
        this.onGeofenceEvent?.({
          geofenceId: geofence.id,
          type: 'exit',
          timestamp: Date.now(),
          location,
        });
      }
    });
  }

  private isLocationInsideGeofence(location: LocationData | null, geofence: Geofence): boolean {
    if (!location) return false;
    
    const distance = this.calculateDistance(
      location.latitude,
      location.longitude,
      geofence.latitude,
      geofence.longitude
    );
    
    return distance <= geofence.radius;
  }

  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  async getAddressFromCoordinates(latitude: number, longitude: number): Promise<string> {
    try {
      const reverseGeocode = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (reverseGeocode.length > 0) {
        const address = reverseGeocode[0];
        return [
          address.street,
          address.city,
          address.region,
          address.country,
        ]
          .filter(Boolean)
          .join(', ');
      }

      return 'Unknown location';
    } catch (error) {
      console.error('Error getting address:', error);
      return 'Unknown location';
    }
  }

  async getCoordinatesFromAddress(address: string): Promise<{ latitude: number; longitude: number } | null> {
    try {
      const geocode = await Location.geocodeAsync(address);

      if (geocode.length > 0) {
        return {
          latitude: geocode[0].latitude,
          longitude: geocode[0].longitude,
        };
      }

      return null;
    } catch (error) {
      console.error('Error getting coordinates:', error);
      return null;
    }
  }

  getLastLocation(): LocationData | null {
    return this.lastLocation;
  }

  isTrackingActive(): boolean {
    return this.isTracking;
  }

  getGeofences(): Geofence[] {
    return [...this.geofences];
  }

  // Mock method for testing
  async simulateLocationUpdate(latitude: number, longitude: number): Promise<void> {
    const mockLocation: LocationData = {
      latitude,
      longitude,
      accuracy: 5,
      timestamp: Date.now(),
    };

    this.lastLocation = mockLocation;
    this.onLocationUpdate?.(mockLocation);
    this.checkGeofences(mockLocation);
  }
}

export const locationService = LocationService.getInstance();
