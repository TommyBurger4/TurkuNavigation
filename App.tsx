import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';

type MapCategory =
  | 'Bus'
  | 'Cafes'
  | 'Shopping'
  | 'Courses'
  | 'Logement'
  | 'Volley'
  | 'Muscu'
  | 'Gare'
  | 'Hopital'
  | 'Pharmacie'
  | 'Laverie'
  | 'Bibliotheque'
  | 'Universite';

type MapPin = {
  id: string;
  title: string;
  category: MapCategory;
  description: string;
  latitude: number;
  longitude: number;
  image: string;
  localImageKey?: string;
  infoLink?: string;
  openingHours?: Array<{
    day: string;
    hours: string;
  }>;
};

const WEEK_DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const MAP_DEFAULT_FILTERS_KEY = 'turku-map-default-filters';

const TURKU_REGION: Region = {
  latitude: 60.4518,
  longitude: 22.2666,
  latitudeDelta: 0.08,
  longitudeDelta: 0.08,
};

const MAP_CATEGORIES: MapCategory[] = [
  'Bus',
  'Cafes',
  'Shopping',
  'Courses',
  'Logement',
  'Volley',
  'Muscu',
  'Gare',
  'Hopital',
  'Pharmacie',
  'Laverie',
  'Bibliotheque',
  'Universite',
];

const MAP_CATEGORY_META: Record<
  MapCategory,
  {
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
    color: string;
  }
> = {
  Bus: { icon: 'bus-stop', color: '#2563EB' },
  Cafes: { icon: 'coffee-outline', color: '#B45309' },
  Shopping: { icon: 'shopping-outline', color: '#DB2777' },
  Courses: { icon: 'cart-outline', color: '#16A34A' },
  Logement: { icon: 'home-city-outline', color: '#7C3AED' },
  Volley: { icon: 'volleyball', color: '#EA580C' },
  Muscu: { icon: 'dumbbell', color: '#0F766E' },
  Gare: { icon: 'train', color: '#475569' },
  Hopital: { icon: 'hospital-box-outline', color: '#DC2626' },
  Pharmacie: { icon: 'pill', color: '#059669' },
  Laverie: { icon: 'washing-machine', color: '#0284C7' },
  Bibliotheque: { icon: 'bookshelf', color: '#7C2D12' },
  Universite: { icon: 'school-outline', color: '#1D4ED8' },
};

const LOCAL_MAP_IMAGES = {
  '2bvolley': require('./Images/2bvolley.png'),
  Aurum: require('./Images/Aurum.png'),
  Educarium: require('./Images/Educarium.png'),
  Educity: require('./Images/Educity.png'),
  Formis: require('./Images/Formis.png'),
  Rodis: require('./Images/Rodis.png'),
  Tyyssija: require('./Images/Tyyssija.png'),
} as const;

const MAP_PINS: MapPin[] = [
  {
    id: 'university-educity',
    title: 'EduCity',
    category: 'Universite',
    description: 'Campus EduCity',
    latitude: 60.44854505692646,
    longitude: 22.297273341893774,
    image: '',
    localImageKey: 'Educity',
  },
  {
    id: 'gym-tyyssija',
    title: 'Tyyssija',
    category: 'Muscu',
    description: 'Salle de muscu du Village Student.',
    latitude: 60.46275599387652,
    longitude: 22.28791574550501,
    image: '',
    localImageKey: 'Tyyssija',
    openingHours: WEEK_DAYS.map((day) => ({ day, hours: '06:00 - 23:00' })),
  },
  {
    id: 'gym-educarium',
    title: 'Educarium',
    category: 'Muscu',
    description: 'Salle de sport',
    latitude: 60.45832424982538,
    longitude: 22.28573776139172,
    image: '',
    localImageKey: 'Educarium',
    infoLink: 'https://www.campussport.fi/en/schedule/',
    openingHours: [
      { day: 'Lundi', hours: '07:00 - 22:00' },
      { day: 'Mardi', hours: '07:00 - 22:00' },
      { day: 'Mercredi', hours: '07:00 - 22:00' },
      { day: 'Jeudi', hours: '07:00 - 22:00' },
      { day: 'Vendredi', hours: '07:00 - 22:00' },
      { day: 'Samedi', hours: '10:00 - 22:00' },
      { day: 'Dimanche', hours: '10:00 - 22:00' },
    ],
  },
  {
    id: 'gym-aurum',
    title: 'Aurum',
    category: 'Muscu',
    description: 'Salle de sport CampusSport',
    latitude: 60.45518507372715,
    longitude: 22.283297768493103,
    image: '',
    localImageKey: 'Aurum',
    openingHours: WEEK_DAYS.map((day) => ({ day, hours: '06:00 - 23:00' })),
  },
  {
    id: 'gym-rodis',
    title: 'Rodis',
    category: 'Muscu',
    description: 'Salle de Sport CampusSport',
    latitude: 60.44956621608893,
    longitude: 22.275344735477145,
    image: '',
    localImageKey: 'Rodis',
    openingHours: [
      { day: 'Lundi', hours: '07:00 - 22:00' },
      { day: 'Mardi', hours: '07:00 - 22:00' },
      { day: 'Mercredi', hours: '07:00 - 22:00' },
      { day: 'Jeudi', hours: '07:00 - 22:00' },
      { day: 'Vendredi', hours: '07:00 - 22:00' },
      { day: 'Samedi', hours: '08:00 - 23:00' },
      { day: 'Dimanche', hours: '08:00 - 23:00' },
    ],
  },
  {
    id: 'gym-formis',
    title: 'Formis',
    category: 'Muscu',
    description: 'Salle CampusSport',
    latitude: 60.455132284653835,
    longitude: 22.260072301719788,
    image: '',
    localImageKey: 'Formis',
    openingHours: WEEK_DAYS.map((day) => ({ day, hours: '06:00 - 23:00' })),
  },
  {
    id: 'volley-beach-volley',
    title: 'Beach Volley',
    category: 'Volley',
    description: '2 terrains de beach volley',
    latitude: 60.445331906645194,
    longitude: 22.29326000702263,
    image: '',
    localImageKey: '2bvolley',
  },
];

export default function App() {
  const mapRef = useRef<MapView | null>(null);
  const [activeMapFilters, setActiveMapFilters] = useState<MapCategory[]>([]);
  const [defaultMapFilters, setDefaultMapFilters] = useState<MapCategory[]>([]);
  const [pendingDefaultFilters, setPendingDefaultFilters] = useState<MapCategory[]>([]);
  const [mapSettingsVisible, setMapSettingsVisible] = useState(false);
  const [selectedPin, setSelectedPin] = useState<MapPin | null>(null);

  useEffect(() => {
    const loadDefaultMapFilters = async () => {
      try {
        const savedValue = await AsyncStorage.getItem(MAP_DEFAULT_FILTERS_KEY);
        const parsedValue = savedValue ? (JSON.parse(savedValue) as MapCategory[]) : [];
        const validFilters = parsedValue.filter((item) => MAP_CATEGORIES.includes(item));

        setDefaultMapFilters(validFilters);
        setPendingDefaultFilters(validFilters);
        setActiveMapFilters(validFilters);
      } catch {
        setDefaultMapFilters([]);
        setPendingDefaultFilters([]);
        setActiveMapFilters([]);
      }
    };

    void loadDefaultMapFilters();
  }, []);

  const today = new Date();
  const todayWeekDayLabel = WEEK_DAYS[today.getDay() === 0 ? 6 : today.getDay() - 1];
  const allMapFiltersSelected = activeMapFilters.length === 0;
  const visibleMapPins =
    activeMapFilters.length === 0
      ? MAP_PINS
      : MAP_PINS.filter((pin) => activeMapFilters.includes(pin.category));

  const toggleMapFilter = (categoryToToggle: MapCategory) => {
    setActiveMapFilters((current) =>
      current.includes(categoryToToggle)
        ? current.filter((item) => item !== categoryToToggle)
        : [...current, categoryToToggle],
    );
  };

  const applyAllMapFilters = () => {
    setActiveMapFilters([]);
  };

  const applyDefaultMapFilters = () => {
    setActiveMapFilters(defaultMapFilters);
  };

  const togglePendingDefaultFilter = (categoryToToggle: MapCategory) => {
    setPendingDefaultFilters((current) =>
      current.includes(categoryToToggle)
        ? current.filter((item) => item !== categoryToToggle)
        : [...current, categoryToToggle],
    );
  };

  const saveDefaultMapFilters = async () => {
    try {
      await AsyncStorage.setItem(MAP_DEFAULT_FILTERS_KEY, JSON.stringify(pendingDefaultFilters));
      setDefaultMapFilters(pendingDefaultFilters);
      setActiveMapFilters(pendingDefaultFilters);
      setMapSettingsVisible(false);
    } catch {
      Alert.alert('Erreur', 'Impossible de sauvegarder les filtres par defaut pour le moment.');
    }
  };

  const recenterOnUserLocation = async () => {
    const permission = await Location.requestForegroundPermissionsAsync();

    if (permission.status !== 'granted') {
      Alert.alert('Permission requise', 'Autorise la localisation pour te recentrer sur ta position.');
      return;
    }

    const currentPosition = await Location.getCurrentPositionAsync({});
    mapRef.current?.animateToRegion(
      {
        latitude: currentPosition.coords.latitude,
        longitude: currentPosition.coords.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      },
      600,
    );
  };

  const openPinInGoogleMaps = async (pin: MapPin) => {
    const label = encodeURIComponent(`${pin.title} ${pin.latitude},${pin.longitude}`);
    await Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${label}`);
  };

  const openPinInfoLink = async (pin: MapPin) => {
    if (pin.infoLink) {
      await Linking.openURL(pin.infoLink);
    }
  };

  const renderMapScreen = () => (
    <SafeAreaView style={styles.mapPage}>
      <View style={styles.mapScreen}>
        <MapView ref={mapRef} style={styles.map} initialRegion={TURKU_REGION}>
          {visibleMapPins.map((pin) => {
            const meta = MAP_CATEGORY_META[pin.category];

            return (
              <Marker
                key={`${pin.id}-${activeMapFilters.join('-') || 'all'}`}
                coordinate={{ latitude: pin.latitude, longitude: pin.longitude }}
                onPress={() => setSelectedPin(pin)}
              >
                <View style={[styles.customPin, { backgroundColor: meta.color }]}>
                  <MaterialCommunityIcons color="#FFFFFF" name={meta.icon} size={16} />
                </View>
              </Marker>
            );
          })}
        </MapView>

        <View style={styles.mapFiltersOverlay}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.mapFiltersRow}
          >
            <Pressable
              onPress={applyAllMapFilters}
              style={[styles.mapFilterChip, allMapFiltersSelected && styles.mapFilterChipActive]}
            >
              <Text
                style={[
                  styles.mapFilterChipText,
                  allMapFiltersSelected && styles.mapFilterChipTextActive,
                ]}
              >
                Tous
              </Text>
            </Pressable>

            {MAP_CATEGORIES.map((categoryItem) => {
              const meta = MAP_CATEGORY_META[categoryItem];
              const isActive = activeMapFilters.includes(categoryItem);

              return (
                <Pressable
                  key={categoryItem}
                  onPress={() => toggleMapFilter(categoryItem)}
                  style={[styles.mapFilterChip, isActive && styles.mapFilterChipActive]}
                >
                  <MaterialCommunityIcons
                    color={isActive ? '#FFFFFF' : meta.color}
                    name={meta.icon}
                    size={16}
                  />
                  <Text style={[styles.mapFilterChipText, isActive && styles.mapFilterChipTextActive]}>
                    {categoryItem}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.defaultActionRow}>
            <Pressable onPress={applyDefaultMapFilters} style={styles.defaultQuickButton}>
              <Text style={styles.defaultQuickButtonText}>Defaut</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.mapFloatingActions}>
          <Pressable onPress={() => setMapSettingsVisible(true)} style={styles.floatingButton}>
            <MaterialCommunityIcons color="#111827" name="tune-variant" size={20} />
          </Pressable>
          <Pressable onPress={() => void recenterOnUserLocation()} style={styles.floatingButtonPrimary}>
            <MaterialCommunityIcons color="#FFFFFF" name="map-marker-radius-outline" size={20} />
          </Pressable>
        </View>

        <Modal
          animationType="slide"
          transparent
          visible={mapSettingsVisible}
          onRequestClose={() => setMapSettingsVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.sheetModal}>
              <View style={styles.sheetHandle} />
              <Text style={styles.sheetTitle}>Filtres par defaut</Text>
              <Text style={styles.sheetSubtitle}>
                Choisis les categories appliquees a l’ouverture. Si tu laisses vide, `Tous` sera utilise.
              </Text>

              <View style={styles.sheetChipsWrap}>
                {MAP_CATEGORIES.map((categoryItem) => {
                  const meta = MAP_CATEGORY_META[categoryItem];
                  const isActive = pendingDefaultFilters.includes(categoryItem);

                  return (
                    <Pressable
                      key={categoryItem}
                      onPress={() => togglePendingDefaultFilter(categoryItem)}
                      style={[styles.sheetChip, isActive && styles.sheetChipActive]}
                    >
                      <MaterialCommunityIcons
                        color={isActive ? '#FFFFFF' : meta.color}
                        name={meta.icon}
                        size={16}
                      />
                      <Text style={[styles.sheetChipText, isActive && styles.sheetChipTextActive]}>
                        {categoryItem}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.sheetButtonsRow}>
                <Pressable
                  onPress={() => setMapSettingsVisible(false)}
                  style={styles.sheetSecondaryButton}
                >
                  <Text style={styles.sheetSecondaryButtonText}>Annuler</Text>
                </Pressable>
                <Pressable onPress={() => void saveDefaultMapFilters()} style={styles.sheetPrimaryButton}>
                  <Text style={styles.sheetPrimaryButtonText}>Enregistrer</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          animationType="slide"
          transparent
          visible={selectedPin !== null}
          onRequestClose={() => setSelectedPin(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.pinModal}>
              {selectedPin ? (
                <>
                  <Image
                    source={
                      selectedPin.localImageKey
                        ? LOCAL_MAP_IMAGES[
                            selectedPin.localImageKey as keyof typeof LOCAL_MAP_IMAGES
                          ]
                        : { uri: selectedPin.image }
                    }
                    style={styles.pinImage}
                  />

                  <View style={styles.pinModalContent}>
                    <View style={styles.pinCategoryBadge}>
                      <MaterialCommunityIcons
                        color={MAP_CATEGORY_META[selectedPin.category].color}
                        name={MAP_CATEGORY_META[selectedPin.category].icon}
                        size={16}
                      />
                      <Text style={styles.pinCategoryText}>{selectedPin.category}</Text>
                    </View>

                    <Text style={styles.pinTitle}>{selectedPin.title}</Text>
                    <Text style={styles.pinDescription}>{selectedPin.description}</Text>

                    {selectedPin.openingHours && selectedPin.openingHours.length > 0 ? (
                      <View style={styles.hoursCard}>
                        <Text style={styles.hoursTitle}>Horaires</Text>
                        {selectedPin.openingHours.map((row) => {
                          const isToday = row.day === todayWeekDayLabel;

                          return (
                            <View
                              key={`${selectedPin.id}-${row.day}`}
                              style={[styles.hoursRow, isToday && styles.hoursRowToday]}
                            >
                              <Text style={[styles.hoursDay, isToday && styles.hoursTodayText]}>
                                {row.day}
                              </Text>
                              <Text style={[styles.hoursValue, isToday && styles.hoursTodayText]}>
                                {row.hours}
                              </Text>
                            </View>
                          );
                        })}
                      </View>
                    ) : null}

                    {selectedPin.infoLink ? (
                      <Pressable
                        onPress={() => void openPinInfoLink(selectedPin)}
                        style={styles.infoLinkButton}
                      >
                        <MaterialCommunityIcons color="#007AFF" name="link-variant" size={16} />
                        <Text style={styles.infoLinkButtonText}>Voir le planning</Text>
                      </Pressable>
                    ) : null}

                    <View style={styles.pinActions}>
                      <Pressable onPress={() => setSelectedPin(null)} style={styles.sheetSecondaryButton}>
                        <Text style={styles.sheetSecondaryButtonText}>Fermer</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => void openPinInGoogleMaps(selectedPin)}
                        style={styles.sheetPrimaryButton}
                      >
                        <Text style={styles.sheetPrimaryButtonText}>Google Maps</Text>
                      </Pressable>
                    </View>
                  </View>
                </>
              ) : null}
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      {renderMapScreen()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  mapPage: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  mapScreen: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  mapFiltersOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
  },
  mapFiltersRow: {
    paddingRight: 8,
    gap: 8,
  },
  mapFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  mapFilterChipActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  mapFilterChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  mapFilterChipTextActive: {
    color: '#FFFFFF',
  },
  defaultActionRow: {
    alignItems: 'flex-start',
    marginTop: 8,
  },
  defaultQuickButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  defaultQuickButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
  },
  mapFloatingActions: {
    position: 'absolute',
    right: 14,
    bottom: 110,
    gap: 10,
  },
  floatingButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  floatingButtonPrimary: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
  },
  customPin: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
  },
  sheetModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 999,
    backgroundColor: '#D1D1D6',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  sheetSubtitle: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: '#6B7280',
  },
  sheetChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 18,
  },
  sheetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sheetChipActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  sheetChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  sheetChipTextActive: {
    color: '#FFFFFF',
  },
  sheetButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 22,
  },
  sheetPrimaryButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#111827',
  },
  sheetPrimaryButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  sheetSecondaryButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
  },
  sheetSecondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  pinModal: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  pinImage: {
    width: '100%',
    height: 220,
    backgroundColor: '#E5E7EB',
  },
  pinModalContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  pinCategoryBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  pinCategoryText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  pinTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    marginTop: 14,
  },
  pinDescription: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: '#4B5563',
  },
  hoursCard: {
    marginTop: 16,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  hoursTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 8,
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  hoursRowToday: {
    backgroundColor: '#EEF6FF',
  },
  hoursDay: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  hoursValue: {
    fontSize: 14,
    color: '#4B5563',
  },
  hoursTodayText: {
    fontWeight: '800',
    color: '#0F172A',
  },
  infoLinkButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#EAF2FF',
  },
  infoLinkButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#007AFF',
  },
  pinActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 22,
  },
});
