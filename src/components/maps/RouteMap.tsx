import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Alert,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';
import { LocationData, Geofence } from '../../services/locationService';

interface RouteMapProps {
  route?: {
    id: string;
    name: string;
    pickupPoints: Array<{
      id: string;
      name: string;
      latitude: number;
      longitude: number;
      time: string;
    }>;
    dropoffPoints: Array<{
      id: string;
      name: string;
      latitude: number;
      longitude: number;
      time: string;
    }>;
    path: Array<{ latitude: number; longitude: number }>;
  };
  currentLocation?: LocationData;
  geofences?: Geofence[];
  showRoute?: boolean;
  showGeofences?: boolean;
  onMarkerPress?: (marker: any) => void;
  onMapPress?: (coordinate: any) => void;
}

const { width, height } = Dimensions.get('window');
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.0922;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

export const RouteMap: React.FC<RouteMapProps> = ({
  route,
  currentLocation,
  geofences = [],
  showRoute = true,
  showGeofences = true,
  onMarkerPress,
  onMapPress,
}) => {
  const mapRef = useRef<MapView>(null);
  const [region, setRegion] = useState({
    latitude: 9.145,
    longitude: 40.4897,
    latitudeDelta: LATITUDE_DELTA,
    longitudeDelta: LONGITUDE_DELTA,
  });

  useEffect(() => {
    if (currentLocation) {
      const newRegion = {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      };
      setRegion(newRegion);
      mapRef.current?.animateToRegion(newRegion, 1000);
    }
  }, [currentLocation]);

  useEffect(() => {
    if (route && route.pickupPoints.length > 0) {
      // Fit map to show all pickup and dropoff points
      const allPoints = [
        ...route.pickupPoints,
        ...route.dropoffPoints,
      ];
      
      if (allPoints.length > 0) {
        const latitudes = allPoints.map(point => point.latitude);
        const longitudes = allPoints.map(point => point.longitude);
        
        const minLat = Math.min(...latitudes);
        const maxLat = Math.max(...latitudes);
        const minLng = Math.min(...longitudes);
        const maxLng = Math.max(...longitudes);
        
        const newRegion = {
          latitude: (minLat + maxLat) / 2,
          longitude: (minLng + maxLng) / 2,
          latitudeDelta: (maxLat - minLat) * 1.5,
          longitudeDelta: (maxLng - minLng) * 1.5,
        };
        
        setRegion(newRegion);
        mapRef.current?.animateToRegion(newRegion, 1000);
      }
    }
  }, [route]);

  const handleMarkerPress = (marker: any) => {
    onMarkerPress?.(marker);
  };

  const handleMapPress = (event: any) => {
    onMapPress?.(event.nativeEvent.coordinate);
  };

  const centerOnCurrentLocation = () => {
    if (currentLocation) {
      const newRegion = {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
      };
      mapRef.current?.animateToRegion(newRegion, 1000);
    } else {
      Alert.alert('Location', 'Current location not available');
    }
  };

  const centerOnRoute = () => {
    if (route && route.pickupPoints.length > 0) {
      const allPoints = [
        ...route.pickupPoints,
        ...route.dropoffPoints,
      ];
      
      const latitudes = allPoints.map(point => point.latitude);
      const longitudes = allPoints.map(point => point.longitude);
      
      const minLat = Math.min(...latitudes);
      const maxLat = Math.max(...latitudes);
      const minLng = Math.min(...longitudes);
      const maxLng = Math.max(...longitudes);
      
      const newRegion = {
        latitude: (minLat + maxLat) / 2,
        longitude: (minLng + maxLng) / 2,
        latitudeDelta: (maxLat - minLat) * 1.5,
        longitudeDelta: (maxLng - minLng) * 1.5,
      };
      
      mapRef.current?.animateToRegion(newRegion, 1000);
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={region}
        onPress={handleMapPress}
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={true}
        showsScale={true}
        showsTraffic={false}
        showsBuildings={true}
        mapType="standard"
      >
        {/* Current Location Marker */}
        {currentLocation && (
          <Marker
            coordinate={{
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
            }}
            title="Your Location"
            description="Current position"
            pinColor={COLORS.PRIMARY}
          >
            <View style={styles.currentLocationMarker}>
              <View style={styles.currentLocationDot} />
              <View style={styles.currentLocationPulse} />
            </View>
          </Marker>
        )}

        {/* Pickup Points */}
        {route?.pickupPoints.map((point) => (
          <Marker
            key={`pickup-${point.id}`}
            coordinate={{
              latitude: point.latitude,
              longitude: point.longitude,
            }}
            title={`Pickup: ${point.name}`}
            description={`Time: ${point.time}`}
            onPress={() => handleMarkerPress({ ...point, type: 'pickup' })}
          >
            <View style={styles.pickupMarker}>
              <Ionicons name="location" size={24} color={COLORS.SUCCESS} />
            </View>
          </Marker>
        ))}

        {/* Dropoff Points */}
        {route?.dropoffPoints.map((point) => (
          <Marker
            key={`dropoff-${point.id}`}
            coordinate={{
              latitude: point.latitude,
              longitude: point.longitude,
            }}
            title={`Dropoff: ${point.name}`}
            description={`Time: ${point.time}`}
            onPress={() => handleMarkerPress({ ...point, type: 'dropoff' })}
          >
            <View style={styles.dropoffMarker}>
              <Ionicons name="flag" size={24} color={COLORS.ERROR} />
            </View>
          </Marker>
        ))}

        {/* Route Path */}
        {showRoute && route?.path && route.path.length > 1 && (
          <Polyline
            coordinates={route.path}
            strokeColor={COLORS.PRIMARY}
            strokeWidth={4}
            lineDashPattern={[1]}
          />
        )}

        {/* Geofences */}
        {showGeofences && geofences.map((geofence) => (
          <Marker
            key={geofence.id}
            coordinate={{
              latitude: geofence.latitude,
              longitude: geofence.longitude,
            }}
            title={geofence.name}
            description={`${geofence.type} zone`}
            onPress={() => handleMarkerPress({ ...geofence, type: 'geofence' })}
          >
            <View style={styles.geofenceMarker}>
              <Ionicons 
                name={geofence.type === 'school' ? 'school' : 'location-circle'} 
                size={20} 
                color={COLORS.WARNING} 
              />
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Map Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={centerOnCurrentLocation}
        >
          <Ionicons name="locate" size={20} color={COLORS.WHITE} />
        </TouchableOpacity>
        
        {route && (
          <TouchableOpacity
            style={styles.controlButton}
            onPress={centerOnRoute}
          >
            <Ionicons name="map" size={20} color={COLORS.WHITE} />
          </TouchableOpacity>
        )}
      </View>

      {/* Route Info */}
      {route && (
        <View style={styles.routeInfo}>
          <Text style={styles.routeName}>{route.name}</Text>
          <Text style={styles.routeDetails}>
            {route.pickupPoints.length} pickup • {route.dropoffPoints.length} dropoff
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  
  map: {
    flex: 1,
  },
  
  currentLocationMarker: {
    position: 'relative',
  },
  
  currentLocationDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.PRIMARY,
    borderWidth: 3,
    borderColor: COLORS.WHITE,
  },
  
  currentLocationPulse: {
    position: 'absolute',
    top: -4,
    left: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.PRIMARY + '40',
    borderWidth: 2,
    borderColor: COLORS.PRIMARY,
  },
  
  pickupMarker: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 20,
    padding: 4,
    borderWidth: 2,
    borderColor: COLORS.SUCCESS,
  },
  
  dropoffMarker: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 20,
    padding: 4,
    borderWidth: 2,
    borderColor: COLORS.ERROR,
  },
  
  geofenceMarker: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 16,
    padding: 3,
    borderWidth: 2,
    borderColor: COLORS.WARNING,
  },
  
  controls: {
    position: 'absolute',
    top: SPACING.LG,
    right: SPACING.LG,
    gap: SPACING.SM,
  },
  
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  
  routeInfo: {
    position: 'absolute',
    bottom: SPACING.LG,
    left: SPACING.LG,
    right: SPACING.LG,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: SPACING.MD,
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  
  routeName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  routeDetails: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
});
