import {useNavigation, useRoute, useTheme} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {ScreenContainer} from '../components';
import {COLORS, SPACING} from '../constants';
import type {RootStackParamList} from '../navigation/types';
import {rf, SCREEN} from '../utils';

type DetailsNav = NativeStackNavigationProp<RootStackParamList, 'Details'>;

export function DetailsScreen() {
  const theme = useTheme();
  const navigation = useNavigation<DetailsNav>();
  const route = useRoute();
  const params = route.params as RootStackParamList['Details'] | undefined;
  const subtitle =
    params?.title != null && params.title.length > 0
      ? params.title
      : 'Example stack screen. Add more routes in RootNavigator.';

  return (
    <ScreenContainer>
      <View style={[styles.body, {backgroundColor: theme.colors.background}]}>
        <Text style={[styles.title, {color: theme.colors.text}]}>Details</Text>
        <Text style={[styles.subtitle, {color: theme.colors.text}]}>
          {subtitle}
        </Text>
        <Text style={[styles.meta, {color: COLORS.primary}]}>
          {Math.round(SCREEN.width)} × {Math.round(SCREEN.height)}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={({pressed}) => [styles.button, pressed && styles.buttonPressed]}>
          <Text style={styles.buttonLabel}>Go back</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'center',
    gap: SPACING.md,
  },
  title: {
    fontSize: rf(28),
    fontWeight: '700',
  },
  subtitle: {
    fontSize: rf(16),
    lineHeight: rf(22),
    opacity: 0.85,
  },
  meta: {
    fontSize: rf(14),
    fontWeight: '500',
  },
  button: {
    marginTop: SPACING.md,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: 10,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonLabel: {
    color: '#fff',
    fontSize: rf(16),
    fontWeight: '600',
  },
});
