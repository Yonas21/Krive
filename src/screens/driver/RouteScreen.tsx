import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Header } from '../../components/common/Header';
// import { RouteMap } from '../../components/maps/RouteMap';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useRouteStore } from '../../store';
import { locationService, LocationData, Geofence } from '../../services/locationService';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

export const RouteScreen: React.FC = () => {
  const { routes, fetchRoutes, currentSession, startSession, endSession, isLoading } = useRouteStore();
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<any>(null);
  const [showRouteDetails, setShowRouteDetails] = useState(false);
  const [isLocationTracking, setIsLocationTracking] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await fetchRoutes();
      await initializeLocation();
    } catch (error) {
      console.error('Error loading route data:', error);
    }
  };

  const initializeLocation = async () => {
    try {
      const hasPermission = await locationService.initialize();
      if (hasPermission) {
        const location = await locationService.getCurrentLocation();
        setCurrentLocation(location);
        
        // Add geofences for schools and pickup points
        const mockGeofences: Geofence[] = [
          {
            id: 'school-1',
            name: 'Addis Ababa School',
            latitude: 9.145,
            longitude: 40.4897,
            radius: 200,
            type: 'school',
          },
          {
            id: 'pickup-1',
            name: 'Central Pickup Point',
            latitude: 9.155,
            longitude: 40.4797,
            radius: 100,
            type: 'pickup',
          },
        ];
        setGeofences(mockGeofences);
      }
    } catch (error) {
      console.error('Error initializing location:', error);
    }
  };

  const startLocationTracking = async () => {
    try {
      await locationService.startLocationTracking(
        (location) => {
          setCurrentLocation(location);
        },
        (event) => {
          handleGeofenceEvent(event);
        }
      );
      setIsLocationTracking(true);
    } catch (error) {
      console.error('Error starting location tracking:', error);
    }
  };

  const stopLocationTracking = () => {
    locationService.stopLocationTracking();
    setIsLocationTracking(false);
  };

  const handleGeofenceEvent = (event: any) => {
    const geofence = geofences.find(g => g.id === event.geofenceId);
    if (geofence) {
      const action = event.type === 'enter' ? 'entered' : 'exited';
      Alert.alert(
        'Geofence Alert',
        `You have ${action} ${geofence.name}`,
        [{ text: 'OK' }]
      );
    }
  };

  const handleStartSession = async (route: any) => {
    try {
      await startSession(route.routeId);
      setSelectedRoute(route);
      await startLocationTracking();
      Alert.alert('Session Started', 'Route session has been started successfully.');
    } catch (error) {
      Alert.alert('Error', 'Failed to start session. Please try again.');
    }
  };

  const handleEndSession = async () => {
    try {
      await endSession();
      stopLocationTracking();
      setSelectedRoute(null);
      Alert.alert('Session Ended', 'Route session has been ended successfully.');
    } catch (error) {
      Alert.alert('Error', 'Failed to end session. Please try again.');
    }
  };

  const handleMarkerPress = (marker: any) => {
    Alert.alert(
      marker.title || 'Location',
      marker.description || 'Location details',
      [{ text: 'OK' }]
    );
  };

  const handleMapPress = (coordinate: any) => {
    console.log('Map pressed at:', coordinate);
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading routes..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="Today's Routes" 
        subtitle="View and manage your routes"
        rightIcon="list"
        onRightPress={() => setShowRouteDetails(true)}
      />
      
      <View style={styles.content}>
        {/* Route Map */}
        <View style={styles.mapContainer}>
          <View style={styles.mapPlaceholder}>
            <Text style={styles.mapPlaceholderText}>Route Map (Temporarily Disabled)</Text>
          </View>
        </View>

        {/* Route Controls */}
        <View style={styles.controlsContainer}>
          {selectedRoute ? (
            <Card style={styles.sessionCard}>
              <View style={styles.sessionHeader}>
                <Ionicons name="play-circle" size={24} color={COLORS.SUCCESS} />
                <Text style={styles.sessionTitle}>Active Session</Text>
              </View>
              
              <Text style={styles.routeName}>{selectedRoute.name}</Text>
              <Text style={styles.routeInfo}>
                {selectedRoute.pickupPoints?.length || 0} pickup points • {selectedRoute.dropoffPoints?.length || 0} dropoff points
              </Text>
              
              <View style={styles.sessionActions}>
                <Button
                  title="End Session"
                  onPress={handleEndSession}
                  variant="danger"
                  fullWidth
                />
              </View>
            </Card>
          ) : (
            <Card style={styles.routesCard}>
              <Text style={styles.sectionTitle}>Available Routes</Text>
              
              {routes.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="map-outline" size={48} color={COLORS.GRAY_400} />
                  <Text style={styles.emptyText}>No routes assigned for today</Text>
                </View>
              ) : (
                <ScrollView style={styles.routesList} showsVerticalScrollIndicator={false}>
                  {routes.map((route) => (
                    <TouchableOpacity
                      key={route.routeId}
                      style={styles.routeItem}
                      onPress={() => setSelectedRoute(route)}
                    >
                      <View style={styles.routeItemHeader}>
                        <View style={styles.routeIcon}>
                          <Ionicons name="bus" size={20} color={COLORS.PRIMARY} />
                        </View>
                        <View style={styles.routeDetails}>
                          <Text style={styles.routeItemName}>{route.name}</Text>
                          <Text style={styles.routeItemInfo}>
                            {route.pickupPoints?.length || 0} stops • {route.estimatedDuration || '30 min'}
                          </Text>
                        </View>
                        <TouchableOpacity
                          style={styles.startButton}
                          onPress={() => handleStartSession(route)}
                        >
                          <Ionicons name="play" size={16} color={COLORS.WHITE} />
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </Card>
          )}
        </View>
      </View>

      {/* Route Details Modal */}
      <Modal
        visible={showRouteDetails}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowRouteDetails(false)}
            >
              <Ionicons name="close" size={24} color={COLORS.TEXT_PRIMARY} />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Route Details</Text>
            <View style={styles.placeholder} />
          </View>
          
          <ScrollView style={styles.modalContent}>
            {selectedRoute && (
              <View>
                <Card style={styles.detailCard}>
                  <Text style={styles.detailTitle}>Route Information</Text>
                  <Text style={styles.detailText}>Name: {selectedRoute.name}</Text>
                  <Text style={styles.detailText}>Duration: {selectedRoute.estimatedDuration || '30 min'}</Text>
                  <Text style={styles.detailText}>Distance: {selectedRoute.distance || '5.2 km'}</Text>
                </Card>
                
                <Card style={styles.detailCard}>
                  <Text style={styles.detailTitle}>Pickup Points</Text>
                  {selectedRoute.pickupPoints?.map((point: any, index: number) => (
                    <View key={index} style={styles.pointItem}>
                      <View style={styles.pointIcon}>
                        <Ionicons name="location" size={16} color={COLORS.SUCCESS} />
                      </View>
                      <View style={styles.pointDetails}>
                        <Text style={styles.pointName}>{point.name}</Text>
                        <Text style={styles.pointTime}>{point.time}</Text>
                      </View>
                    </View>
                  ))}
                </Card>
                
                <Card style={styles.detailCard}>
                  <Text style={styles.detailTitle}>Dropoff Points</Text>
                  {selectedRoute.dropoffPoints?.map((point: any, index: number) => (
                    <View key={index} style={styles.pointItem}>
                      <View style={styles.pointIcon}>
                        <Ionicons name="flag" size={16} color={COLORS.ERROR} />
                      </View>
                      <View style={styles.pointDetails}>
                        <Text style={styles.pointName}>{point.name}</Text>
                        <Text style={styles.pointTime}>{point.time}</Text>
                      </View>
                    </View>
                  ))}
                </Card>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  
  content: {
    flex: 1,
  },
  
  mapContainer: {
    flex: 1,
  },
  
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.BACKGROUND,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SPACING.LG,
    maxHeight: '50%',
  },
  
  sessionCard: {
    padding: SPACING.LG,
  },
  
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.MD,
  },
  
  sessionTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.SUCCESS,
    marginLeft: SPACING.SM,
  },
  
  routeName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  routeInfo: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.LG,
  },
  
  sessionActions: {
    marginTop: SPACING.MD,
  },
  
  routesCard: {
    padding: SPACING.LG,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.MD,
  },
  
  emptyState: {
    alignItems: 'center',
    padding: SPACING.XL,
  },
  
  emptyText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginTop: SPACING.MD,
  },
  
  routesList: {
    maxHeight: 200,
  },
  
  routeItem: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: SPACING.MD,
    marginBottom: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  
  routeItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  routeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.PRIMARY + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  routeDetails: {
    flex: 1,
  },
  
  routeItemName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  routeItemInfo: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  startButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.SUCCESS,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.LG,
    paddingVertical: SPACING.MD,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  
  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  modalTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
  },
  
  placeholder: {
    width: 40,
  },
  
  modalContent: {
    flex: 1,
    padding: SPACING.LG,
  },
  
  detailCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  detailTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.MD,
  },
  
  detailText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.XS,
  },
  
  pointItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.MD,
  },
  
  pointIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.GRAY_100,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  pointDetails: {
    flex: 1,
  },
  
  pointName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
  },
  
  pointTime: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.GRAY_100,
  },
  
  mapPlaceholderText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
});
