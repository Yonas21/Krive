import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Polyline } from 'react-native-maps';

import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useRouteStore, useAuthStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';
import { Route, Stop } from '../../types';

const { width } = Dimensions.get('window');

export const RouteScreen: React.FC = () => {
  const { user } = useAuthStore();
  const { routes, fetchRoutes, isLoading } = useRouteStore();
  const [refreshing, setRefreshing] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);
  const [mapRegion, setMapRegion] = useState({
    latitude: 9.0054, // Addis Ababa center
    longitude: 38.7636,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await fetchRoutes();
      if (routes.length > 0) {
        setSelectedRoute(routes[0]);
        updateMapRegion(routes[0]);
      }
    } catch (error) {
      console.error('Error loading routes:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const updateMapRegion = (route: Route) => {
    if (route.stops.length === 0) return;

    const lats = route.stops.map(stop => stop.lat);
    const lngs = route.stops.map(stop => stop.lng);
    
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    
    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;
    const deltaLat = (maxLat - minLat) * 1.5;
    const deltaLng = (maxLng - minLng) * 1.5;

    setMapRegion({
      latitude: centerLat,
      longitude: centerLng,
      latitudeDelta: Math.max(deltaLat, 0.01),
      longitudeDelta: Math.max(deltaLng, 0.01),
    });
  };

  const handleRouteSelect = (route: Route) => {
    setSelectedRoute(route);
    updateMapRegion(route);
    setSelectedStop(null);
  };

  const handleStopSelect = (stop: Stop) => {
    setSelectedStop(stop);
    setMapRegion({
      latitude: stop.lat,
      longitude: stop.lng,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const getRouteCoordinates = (route: Route) => {
    return route.stops.map(stop => ({
      latitude: stop.lat,
      longitude: stop.lng,
    }));
  };

  const formatTime = (time: string) => {
    return time;
  };

  const getStopIcon = (stop: Stop) => {
    if (stop.order === 1) return 'play'; // First stop
    if (stop.order === selectedRoute?.stops.length) return 'flag'; // Last stop
    return 'ellipse'; // Intermediate stops
  };

  const getStopColor = (stop: Stop) => {
    if (stop.order === 1) return COLORS.SUCCESS; // First stop
    if (stop.order === selectedRoute?.stops.length) return COLORS.ERROR; // Last stop
    return COLORS.PRIMARY; // Intermediate stops
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading routes..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="Routes" 
        subtitle={`${routes.length} routes available`}
        rightIcon="refresh"
        onRightPress={handleRefresh}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {routes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Card style={styles.emptyCard}>
              <Ionicons name="map-outline" size={64} color={COLORS.GRAY_400} />
              <Text style={styles.emptyTitle}>No Routes Available</Text>
              <Text style={styles.emptySubtitle}>
                No routes have been assigned to you yet. Contact your supervisor.
              </Text>
            </Card>
          </View>
        ) : (
          <View style={styles.content}>
            {/* Route Selection */}
            <View style={styles.routeSelection}>
              <Text style={styles.sectionTitle}>Select Route</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {routes.map((route) => (
                  <TouchableOpacity
                    key={route.routeId}
                    style={[
                      styles.routeOption,
                      selectedRoute?.routeId === route.routeId && styles.routeOptionActive
                    ]}
                    onPress={() => handleRouteSelect(route)}
                  >
                    <Text style={[
                      styles.routeOptionText,
                      selectedRoute?.routeId === route.routeId && styles.routeOptionTextActive
                    ]}>
                      {route.name}
                    </Text>
                    <Text style={[
                      styles.routeOptionSubtext,
                      selectedRoute?.routeId === route.routeId && styles.routeOptionSubtextActive
                    ]}>
                      {route.stops.length} stops
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Map View */}
            {selectedRoute && (
              <Card style={styles.mapCard}>
                <View style={styles.mapHeader}>
                  <Text style={styles.mapTitle}>{selectedRoute.name}</Text>
                  <Text style={styles.mapSubtitle}>
                    {selectedRoute.stops.length} stops • Capacity: {selectedRoute.capacity}
                  </Text>
                </View>

                <View style={styles.mapContainer}>
                  <MapView
                    style={styles.map}
                    region={mapRegion}
                    showsUserLocation
                    showsMyLocationButton
                  >
                    {/* Route Line */}
                    <Polyline
                      coordinates={getRouteCoordinates(selectedRoute)}
                      strokeColor={COLORS.PRIMARY}
                      strokeWidth={3}
                    />

                    {/* Stop Markers */}
                    {selectedRoute.stops.map((stop) => (
                      <Marker
                        key={stop.stopId}
                        coordinate={{
                          latitude: stop.lat,
                          longitude: stop.lng,
                        }}
                        title={stop.name}
                        description={`Stop ${stop.order} • ${stop.estimatedTime}`}
                        onPress={() => handleStopSelect(stop)}
                      >
                        <View style={[
                          styles.markerContainer,
                          { backgroundColor: getStopColor(stop) }
                        ]}>
                          <Ionicons 
                            name={getStopIcon(stop) as any} 
                            size={16} 
                            color={COLORS.WHITE} 
                          />
                        </View>
                      </Marker>
                    ))}
                  </MapView>
                </View>
              </Card>
            )}

            {/* Route Details */}
            {selectedRoute && (
              <Card style={styles.detailsCard}>
                <Text style={styles.detailsTitle}>Route Details</Text>
                
                <View style={styles.detailsGrid}>
                  <View style={styles.detailItem}>
                    <Ionicons name="location" size={20} color={COLORS.PRIMARY} />
                    <Text style={styles.detailLabel}>Stops</Text>
                    <Text style={styles.detailValue}>{selectedRoute.stops.length}</Text>
                  </View>
                  
                  <View style={styles.detailItem}>
                    <Ionicons name="people" size={20} color={COLORS.SECONDARY} />
                    <Text style={styles.detailLabel}>Capacity</Text>
                    <Text style={styles.detailValue}>{selectedRoute.capacity}</Text>
                  </View>
                  
                  <View style={styles.detailItem}>
                    <Ionicons name="time" size={20} color={COLORS.WARNING} />
                    <Text style={styles.detailLabel}>Windows</Text>
                    <Text style={styles.detailValue}>{selectedRoute.windows.length}</Text>
                  </View>
                  
                  <View style={styles.detailItem}>
                    <Ionicons name="checkmark-circle" size={20} color={COLORS.SUCCESS} />
                    <Text style={styles.detailLabel}>Status</Text>
                    <Text style={styles.detailValue}>
                      {selectedRoute.status.charAt(0).toUpperCase() + selectedRoute.status.slice(1)}
                    </Text>
                  </View>
                </View>
              </Card>
            )}

            {/* Stops List */}
            {selectedRoute && (
              <Card style={styles.stopsCard}>
                <Text style={styles.stopsTitle}>Stops</Text>
                
                <View style={styles.stopsList}>
                  {selectedRoute.stops.map((stop, index) => (
                    <TouchableOpacity
                      key={stop.stopId}
                      style={[
                        styles.stopItem,
                        selectedStop?.stopId === stop.stopId && styles.stopItemActive
                      ]}
                      onPress={() => handleStopSelect(stop)}
                    >
                      <View style={styles.stopOrder}>
                        <Text style={styles.stopOrderText}>{stop.order}</Text>
                      </View>
                      
                      <View style={styles.stopInfo}>
                        <Text style={styles.stopName}>{stop.name}</Text>
                        <Text style={styles.stopTime}>
                          {stop.estimatedTime} • {stop.lat.toFixed(4)}, {stop.lng.toFixed(4)}
                        </Text>
                      </View>
                      
                      <Ionicons 
                        name="chevron-forward" 
                        size={20} 
                        color={COLORS.GRAY_400} 
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </Card>
            )}

            {/* Time Windows */}
            {selectedRoute && (
              <Card style={styles.windowsCard}>
                <Text style={styles.windowsTitle}>Time Windows</Text>
                
                <View style={styles.windowsList}>
                  {selectedRoute.windows.map((window, index) => (
                    <View key={index} style={styles.windowItem}>
                      <View style={styles.windowHeader}>
                        <Ionicons 
                          name={window.type === 'AM' ? 'sunny' : 'moon'} 
                          size={20} 
                          color={window.type === 'AM' ? COLORS.WARNING : COLORS.PRIMARY} 
                        />
                        <Text style={styles.windowType}>{window.type}</Text>
                      </View>
                      
                      <Text style={styles.windowTime}>
                        {formatTime(window.start)} - {formatTime(window.end)}
                      </Text>
                    </View>
                  ))}
                </View>
              </Card>
            )}

            {/* Quick Actions */}
            <View style={styles.actionsContainer}>
              <Button
                title="Start Route"
                onPress={() => {/* Navigate to route session */}}
                icon={<Ionicons name="play" size={20} color={COLORS.WHITE} />}
                style={styles.actionButton}
              />
              
              <Button
                title="View Schedule"
                onPress={() => {/* Navigate to schedule */}}
                variant="outline"
                icon={<Ionicons name="calendar" size={20} color={COLORS.PRIMARY} />}
                style={styles.actionButton}
              />
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  
  scrollView: {
    flex: 1,
  },
  
  scrollContent: {
    paddingBottom: SPACING.XL,
  },
  
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.LG,
  },
  
  emptyCard: {
    alignItems: 'center',
    padding: SPACING.XL,
  },
  
  emptyTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginTop: SPACING.LG,
    marginBottom: SPACING.MD,
  },
  
  emptySubtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 20,
  },
  
  content: {
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.MD,
  },
  
  routeSelection: {
    marginBottom: SPACING.LG,
  },
  
  sectionTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.SM,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  
  routeOption: {
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    marginRight: SPACING.SM,
    borderRadius: 20,
    backgroundColor: COLORS.GRAY_100,
    borderWidth: 2,
    borderColor: 'transparent',
    minWidth: 120,
  },
  
  routeOptionActive: {
    backgroundColor: COLORS.PRIMARY + '20',
    borderColor: COLORS.PRIMARY,
  },
  
  routeOptionText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
  
  routeOptionTextActive: {
    color: COLORS.PRIMARY,
  },
  
  routeOptionSubtext: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    marginTop: SPACING.XS,
  },
  
  routeOptionSubtextActive: {
    color: COLORS.PRIMARY,
  },
  
  mapCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  mapHeader: {
    marginBottom: SPACING.LG,
  },
  
  mapTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  mapSubtitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  mapContainer: {
    height: 300,
    borderRadius: 12,
    overflow: 'hidden',
  },
  
  map: {
    flex: 1,
  },
  
  markerContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.WHITE,
  },
  
  detailsCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  detailsTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.MD,
  },
  
  detailItem: {
    width: (width - SPACING.LG * 2 - SPACING.MD) / 2,
    alignItems: 'center',
    padding: SPACING.MD,
    backgroundColor: COLORS.GRAY_50,
    borderRadius: 12,
  },
  
  detailLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginTop: SPACING.XS,
  },
  
  detailValue: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginTop: SPACING.XS,
  },
  
  stopsCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  stopsTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  stopsList: {
    gap: SPACING.SM,
  },
  
  stopItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.MD,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  
  stopItemActive: {
    borderColor: COLORS.PRIMARY,
    backgroundColor: COLORS.PRIMARY + '05',
  },
  
  stopOrder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.PRIMARY + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  stopOrderText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
  },
  
  stopInfo: {
    flex: 1,
  },
  
  stopName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  stopTime: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  windowsCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  windowsTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.LG,
  },
  
  windowsList: {
    gap: SPACING.MD,
  },
  
  windowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.MD,
    backgroundColor: COLORS.GRAY_50,
    borderRadius: 12,
  },
  
  windowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  windowType: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.TEXT_PRIMARY,
    marginLeft: SPACING.SM,
  },
  
  windowTime: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  actionsContainer: {
    flexDirection: 'row',
    gap: SPACING.MD,
  },
  
  actionButton: {
    flex: 1,
  },
});
