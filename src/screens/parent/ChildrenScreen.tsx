import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { Header } from '../../components/common/Header';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useChildStore, useVoucherStore } from '../../store';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';
import { Child } from '../../types';

export const ChildrenScreen: React.FC = () => {
  const { children, fetchChildren, deleteChild, isLoading, error } = useChildStore();
  const { vouchers, fetchVouchers } = useVoucherStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await Promise.all([
        fetchChildren(),
        fetchVouchers(),
      ]);
    } catch (error) {
      console.error('Error loading children data:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleDeleteChild = (child: Child) => {
    Alert.alert(
      'Delete Child',
      `Are you sure you want to delete ${child.name}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteChild(child.childId);
            } catch (error) {
              console.error('Error deleting child:', error);
            }
          },
        },
      ]
    );
  };

  const getChildVouchers = (childId: string) => {
    return vouchers.filter(v => v.assigneeChildId === childId);
  };

  const getActiveVouchers = (childId: string) => {
    return getChildVouchers(childId).filter(v => 
      v.state === 'active' || v.state === 'partially_used'
    );
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen text="Loading children..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header 
        title="My Children" 
        subtitle={`${children.length} children registered`}
        rightIcon="add"
        onRightPress={() => {/* Navigate to add child */}}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {children.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Card style={styles.emptyCard}>
              <Ionicons name="people-outline" size={64} color={COLORS.GRAY_400} />
              <Text style={styles.emptyTitle}>No Children Added</Text>
              <Text style={styles.emptySubtitle}>
                Add your children to start managing their school transport
              </Text>
              <Button
                title="Add Child"
                onPress={() => {/* Navigate to add child */}}
                style={styles.addButton}
              />
            </Card>
          </View>
        ) : (
          <View style={styles.content}>
            {children.map((child) => {
              const childVouchers = getChildVouchers(child.childId);
              const activeVouchers = getActiveVouchers(child.childId);
              
              return (
                <Card key={child.childId} style={styles.childCard}>
                  <View style={styles.childHeader}>
                    <View style={styles.childInfo}>
                      <View style={styles.childAvatar}>
                        <Text style={styles.childInitial}>
                          {child.name.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View style={styles.childDetails}>
                        <Text style={styles.childName}>{child.name}</Text>
                        <Text style={styles.childGrade}>{child.grade}</Text>
                        <Text style={styles.childCode}>ID: {child.studentCode}</Text>
                      </View>
                    </View>
                    <View style={styles.childActions}>
                      <TouchableOpacity style={styles.actionButton}>
                        <Ionicons name="create-outline" size={20} color={COLORS.PRIMARY} />
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={styles.actionButton}
                        onPress={() => handleDeleteChild(child)}
                      >
                        <Ionicons name="trash-outline" size={20} color={COLORS.ERROR} />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.childStats}>
                    <View style={styles.statItem}>
                      <Text style={styles.statNumber}>{childVouchers.length}</Text>
                      <Text style={styles.statLabel}>Total Vouchers</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={styles.statNumber}>{activeVouchers.length}</Text>
                      <Text style={styles.statLabel}>Active Vouchers</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Text style={styles.statNumber}>
                        {activeVouchers.reduce((sum, v) => sum + v.rideBalance, 0)}
                      </Text>
                      <Text style={styles.statLabel}>Rides Left</Text>
                    </View>
                  </View>

                  {child.emergencyContact && (
                    <View style={styles.emergencyContact}>
                      <Text style={styles.emergencyTitle}>Emergency Contact</Text>
                      <View style={styles.contactInfo}>
                        <Ionicons name="person" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.contactText}>
                          {child.emergencyContact.name} ({child.emergencyContact.relationship})
                        </Text>
                      </View>
                      <View style={styles.contactInfo}>
                        <Ionicons name="call" size={16} color={COLORS.TEXT_SECONDARY} />
                        <Text style={styles.contactText}>{child.emergencyContact.phone}</Text>
                      </View>
                    </View>
                  )}

                  <View style={styles.childActions}>
                    <Button
                      title="Buy Voucher"
                      onPress={() => {/* Navigate to buy voucher */}}
                      variant="outline"
                      size="small"
                      style={styles.actionButton}
                    />
                    <Button
                      title="View History"
                      onPress={() => {/* Navigate to ride history */}}
                      variant="ghost"
                      size="small"
                      style={styles.actionButton}
                    />
                    <Button
                      title="Edit Details"
                      onPress={() => {/* Navigate to edit child */}}
                      variant="ghost"
                      size="small"
                      style={styles.actionButton}
                    />
                  </View>
                </Card>
              );
            })}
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
    marginBottom: SPACING.XL,
  },
  
  addButton: {
    minWidth: 120,
  },
  
  content: {
    paddingHorizontal: SPACING.LG,
    paddingTop: SPACING.MD,
  },
  
  childCard: {
    marginBottom: SPACING.LG,
    padding: SPACING.LG,
  },
  
  childHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.LG,
  },
  
  childInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  childAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.PRIMARY + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.MD,
  },
  
  childInitial: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XL,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
  },
  
  childDetails: {
    flex: 1,
  },
  
  childName: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  childGrade: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.MEDIUM,
    color: COLORS.SECONDARY,
    marginBottom: SPACING.XS,
  },
  
  childCode: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  childActions: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  
  actionButton: {
    padding: SPACING.SM,
  },
  
  childStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: SPACING.MD,
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
    marginBottom: SPACING.LG,
  },
  
  statItem: {
    alignItems: 'center',
  },
  
  statNumber: {
    fontSize: TYPOGRAPHY.FONT_SIZE.LG,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.PRIMARY,
    marginBottom: SPACING.XS,
  },
  
  statLabel: {
    fontSize: TYPOGRAPHY.FONT_SIZE.XS,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
  },
  
  emergencyContact: {
    marginBottom: SPACING.LG,
  },
  
  emergencyTitle: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.BOLD,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: SPACING.SM,
  },
  
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.XS,
  },
  
  contactText: {
    fontSize: TYPOGRAPHY.FONT_SIZE.SM,
    fontFamily: TYPOGRAPHY.FONT_FAMILY.REGULAR,
    color: COLORS.TEXT_SECONDARY,
    marginLeft: SPACING.SM,
  },
});
