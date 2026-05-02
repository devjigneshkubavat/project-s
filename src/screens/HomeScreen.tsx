import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Image, Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ScreenContainer} from '../components';
import {BESNU, COLORS, SPACING} from '../constants';
import type {RootStackParamList} from '../navigation/types';
import {rf} from '../utils';
import { ICONS } from '../constants/iconConstants';
import { SVG_ICONS } from '../constants/svgConstants';
import { SvgProps } from 'react-native-svg';

type HomeNav = NativeStackNavigationProp<RootStackParamList, 'Home'>;

type MenuItem = {
  id: number;
  label: string;
  route?: keyof RootStackParamList;
  icon: React.FC<SvgProps>;
};

const MENU: MenuItem[] = [
  {id:1,label: 'નવું કાર્ડ બનાવો', route: 'BesnuForm', icon: SVG_ICONS.newCardPencil},
  {id:2,label: 'મારા કાર્ડ', icon: SVG_ICONS.myCards},
  {id:3,label: 'ભાષા બદલો', icon: SVG_ICONS.settings},
  {id:4,label: 'રિવ્યૂ આપો', icon: SVG_ICONS.reviews},
  {id:5,  label: 'શેર એપ્લિકેશન', icon: SVG_ICONS.share},
  {id: 6,label: 'એપ્લિકેશન', icon: SVG_ICONS.more},
];

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<HomeNav>();

  const handlePress = (item: MenuItem) => {
    if (item.route) {
      navigation.navigate(item.route);
    } else {
      // handle other actions later
      console.log(item.label);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.contentContainer,
          {
            paddingTop: insets.top,
            paddingBottom: insets.bottom + SPACING.md,
          },
        ]}>
        
        {/* Header Banner */}
        <View style={styles.header}>
          <Image source={ICONS.homePageHeaderBanner} style={styles.headerBanner} />
        </View>


        {/* Grid Menu */}
        <View style={styles.grid}>
          {MENU.map((item, index) => (
            <View key={index} style={styles.cardWrapper}>
              <Pressable
                onPress={() => handlePress(item)}
                style={({pressed}) => [
                  styles.card,
                  pressed && styles.cardPressed,
                ]}>
                <View style={styles.cardTop} >
                  <item.icon width={40} height={40} />
                </View>
                <View style={styles.cardBottom}>
                  <Text style={styles.cardLabel}>{item.label}</Text>
                </View>
              </Pressable>
            </View>
          ))}
        </View>

        {/* Footer */}
        <Text style={styles.footer}>એપ્લિકેશનની માહિતી</Text>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: BESNU.background,
  },
  contentContainer: {
    flexGrow: 1,
  },

  /* Header */
  header: {
    marginBottom: SPACING.lg,
    alignItems: 'center',
    overflow: 'hidden',
    width: '100%',
    height: 280
  },
  om: {
    fontSize: rf(16),
    color: '#fff',
    marginBottom: SPACING.sm,
  },
  headerTitle: {
    fontSize: rf(20),
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    lineHeight: rf(26),
  },

  /* Grid */
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',

  },
  cardWrapper: {
    width: '48%',
    paddingHorizontal: SPACING.sm,
    marginBottom: SPACING.md,
  },

  cardPressed: {
    opacity: 0.85,
  },

  /* Footer */
  footer: {
    marginTop: SPACING.sm,
    textAlign: 'center',
    color: '#eee',
    fontSize: rf(13),
  },
  headerBanner: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  card: {
    width: '100%',
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#c8c8c8',
    backgroundColor: '#fff',
  },
  
  cardTop: {
    // height: 110,                    // slightly taller icon area
    backgroundColor: BESNU.background,  // orange — keep as-is
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
  },
  
  cardBottom: {
    position: 'relative',
    overflow: 'visible',
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },

  cardLabel: {
    fontSize: rf(15),               // slightly larger
    fontWeight: '700',
    color: '#1a1a1a',               // dark/black text as seen in image
    textAlign: 'center',
  },
});