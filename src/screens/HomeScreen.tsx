import {useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {ScreenContainer} from '../components';
import {BESNU, COLORS, SPACING} from '../constants';
import type {RootStackParamList} from '../navigation/types';
import {rf} from '../utils';

type HomeNav = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<HomeNav>();

  return (
    <ScreenContainer>
      <View
        style={[
          styles.container,
          {paddingTop: insets.top + SPACING.lg, paddingBottom: insets.bottom + SPACING.lg},
        ]}>
        <Text style={styles.title}>{'બેસણું'}</Text>
        <Text style={styles.subtitle}>
          Create a memorial invitation card. Open the form to enter details.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('BesnuForm')}
          style={({pressed}) => [
            styles.cta,
            pressed && styles.ctaPressed,
          ]}>
          <Text style={styles.ctaLabel}>Go to form</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundLight,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
    gap: SPACING.md,
  },
  title: {
    fontSize: rf(28),
    fontWeight: '700',
    color: COLORS.textLight,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: rf(16),
    lineHeight: rf(22),
    color: COLORS.textLight,
    opacity: 0.8,
    textAlign: 'center',
  },
  cta: {
    marginTop: SPACING.md,
    alignSelf: 'stretch',
    backgroundColor: BESNU.header,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: 12,
    alignItems: 'center',
  },
  ctaPressed: {
    opacity: 0.9,
  },
  ctaLabel: {
    color: '#fff',
    fontSize: rf(17),
    fontWeight: '700',
  },
});
