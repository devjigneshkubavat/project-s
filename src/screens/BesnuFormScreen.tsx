import {useCallback, useMemo, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  PixelRatio,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import {CameraRoll} from '@react-native-camera-roll/camera-roll';
import {launchImageLibrary} from 'react-native-image-picker';
import {captureRef} from 'react-native-view-shot';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {AntimYatraCardTemplate, ScreenContainer} from '../components';
import {APP_DISPLAY_NAME, BESNU, SPACING} from '../constants';
import type {RootStackParamList} from '../navigation/types';
import {buildAntimYatraCardModel, hs, rf, SCREEN} from '../utils';

type BesnuNav = NativeStackNavigationProp<RootStackParamList, 'BesnuForm'>;

type LiSender = {id: string; name: string; mobile: string};
type LiGroup = {id: string; blockPrefix: string; senders: LiSender[]};

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

const LOCATION_NOTE_GUJ =
  'નોંધ: આ લિંક કાર્ડમાં દેખાશે નહીં. તેનો ઉપયોગ માત્ર કાર્ડ શેર કરવા માટે જ થાય છે.';

const DESCRIPTION_TEMPLATE_GUJ =
  'દિલગીરી સાથે જણાવવાનું કે અમારા [relation] [late] [name] નો સ્વર્ગવાસ થયેલ છે. પરમકૃપાળુ પરમાત્મા સદ્ગત દિવ્ય આત્માને શાંતિ પ્રદાન કરે એવી પ્રભુના ચરણોમાં પ્રાર્થના.';

const initialLiGroups = (): LiGroup[] => [
  {
    id: makeId(),
    blockPrefix: 'લિ.',
    senders: [{id: makeId(), name: '', mobile: ''}],
  },
];

const initialFields = () => ({
  eventName: 'અંતિમયાત્રા',
  deceasedName: '',
  relation: '',
  deathDate: '',
  age: '',
  tithi: '',
  village: '',
  besnuDate: '',
  startTime: '',
  endTime: '',
  telephonic: false,
  address: '',
  locationUrl: '',
  photoUri: null as string | null,
});

export function BesnuFormScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<BesnuNav>();
  const isDarkMode = useColorScheme() === 'dark';

  const [fields, setFields] = useState(initialFields);
  const [liGroups, setLiGroups] = useState(initialLiGroups);
  const [savingCard, setSavingCard] = useState(false);
  const cardShotRef = useRef<View>(null);

  const cardWidth = Math.min(SCREEN.width - SPACING.md * 2, 400);

  const cardModel = useMemo(
    () => buildAntimYatraCardModel(fields, DESCRIPTION_TEMPLATE_GUJ, liGroups),
    [fields, liGroups],
  );

  const pickPhoto = useCallback(() => {
    launchImageLibrary(
      {mediaType: 'photo', selectionLimit: 1, quality: 1},
      response => {
        if (response.didCancel) {
          return;
        }
        if (response.errorMessage) {
          Alert.alert('Photo', response.errorMessage);
          return;
        }
        const uri = response.assets?.[0]?.uri;
        if (uri) {
          setFields(prev => ({...prev, photoUri: uri}));
        }
      },
    );
  }, []);

  const saveCardToGallery = useCallback(async () => {
    if (!cardShotRef.current) {
      return;
    }
    setSavingCard(true);
    try {
      await new Promise<void>(resolve => {
        requestAnimationFrame(() => resolve());
      });
      const outWidth = Math.min(
        1800,
        Math.max(1, Math.round(cardWidth * PixelRatio.get())),
      );
      const uri = await captureRef(cardShotRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
        width: outWidth,
      });
      await CameraRoll.save(uri, {type: 'photo', album: APP_DISPLAY_NAME});
      Alert.alert('Saved', 'The card was saved to your gallery.');
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : String(e);
      Alert.alert('Could not save', message);
    } finally {
      setSavingCard(false);
    }
  }, [cardWidth]);

  const resetAll = useCallback(() => {
    setFields(initialFields());
    setLiGroups(initialLiGroups());
  }, []);

  useFocusEffect(
    useCallback(() => {
      StatusBar.setBarStyle('light-content');
      return () => {
        StatusBar.setBarStyle(isDarkMode ? 'light-content' : 'dark-content');
      };
    }, [isDarkMode]),
  );

  const setField = useCallback(
    <K extends keyof ReturnType<typeof initialFields>>(key: K, value: (typeof fields)[K]) => {
      setFields(prev => ({...prev, [key]: value}));
    },
    [],
  );

  const updateLiPrefix = useCallback((groupId: string, blockPrefix: string) => {
    setLiGroups(prev =>
      prev.map(g => (g.id === groupId ? {...g, blockPrefix} : g)),
    );
  }, []);

  const updateSender = useCallback(
    (groupId: string, senderId: string, patch: Partial<Pick<LiSender, 'name' | 'mobile'>>) => {
      setLiGroups(prev =>
        prev.map(g => {
          if (g.id !== groupId) {
            return g;
          }
          return {
            ...g,
            senders: g.senders.map(s =>
              s.id === senderId ? {...s, ...patch} : s,
            ),
          };
        }),
      );
    },
    [],
  );

  const addSenderRow = useCallback((groupId: string) => {
    setLiGroups(prev =>
      prev.map(g =>
        g.id === groupId
          ? {...g, senders: [...g.senders, {id: makeId(), name: '', mobile: ''}]}
          : g,
      ),
    );
  }, []);

  const addLiGroup = useCallback(() => {
    setLiGroups(prev => [
      ...prev,
      {
        id: makeId(),
        blockPrefix: 'લિ.',
        senders: [{id: makeId(), name: '', mobile: ''}],
      },
    ]);
  }, []);

  const chipDefs = useMemo(
    () =>
      [
        {token: '[name]', label: 'નામ'},
        {token: '[late]', label: 'સ્વ.'},
        {token: '[date]', label: 'તારીખ'},
        {token: '[relation]', label: 'સંબંધ'},
      ] as const,
    [],
  );

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.header, {paddingTop: insets.top}]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={12}
            onPress={() => navigation.goBack()}
            style={({pressed}) => [styles.headerIconBtn, pressed && styles.pressed]}>
            <Text style={styles.headerIcon}>←</Text>
          </Pressable>
          <Text style={styles.headerTitle}>બેસણું</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset form"
            hitSlop={12}
            onPress={resetAll}
            style={({pressed}) => [styles.headerIconBtn, pressed && styles.pressed]}>
            <Text style={styles.headerIcon}>↻</Text>
          </Pressable>
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            {paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.xl},
          ]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>કાર્ય નું નામ</Text>
            <View style={styles.row}>
              <TextInput
                value={fields.eventName}
                onChangeText={t => setField('eventName', t)}
                placeholder="કાર્ય નું નામ"
                placeholderTextColor={BESNU.muted}
                style={[styles.input, styles.inputFlex]}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add photo"
                onPress={pickPhoto}
                style={({pressed}) => [
                  styles.cameraBox,
                  pressed && styles.pressed,
                ]}>
                <Text style={styles.cameraGlyph}>📷</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.fieldBlock}>
            <Text style={styles.label}>મૃતકનું નામ</Text>
            <View style={styles.row}>
              <View style={[styles.input, styles.prefixBox]}>
                <Text style={styles.prefixText}>સ્વ.</Text>
              </View>
              <TextInput
                value={fields.deceasedName}
                onChangeText={t => setField('deceasedName', t)}
                placeholder="મૃતકનું નામ"
                placeholderTextColor={BESNU.muted}
                style={[styles.input, styles.inputFlex]}
              />
            </View>
          </View>

          <View style={styles.fieldBlock}>
            <Text style={styles.label}>મૃતક સાથેનો સંબંધ</Text>
            <TextInput
              value={fields.relation}
              onChangeText={t => setField('relation', t)}
              placeholder="મૃતક સાથેનો સંબંધ"
              placeholderTextColor={BESNU.muted}
              style={styles.input}
            />
          </View>

          <View style={styles.fieldBlock}>
            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>દેવલોક પામ્યાની તારીખ</Text>
                <View style={styles.inputRowEnd}>
                  <TextInput
                    value={fields.deathDate}
                    onChangeText={t => setField('deathDate', t)}
                    placeholder="તારીખ"
                    placeholderTextColor={BESNU.muted}
                    style={[styles.input, styles.inputInRow]}
                  />
                  <Text style={styles.trailingIcon}>📅</Text>
                </View>
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>મૃતક ની ઉંમર</Text>
                <TextInput
                  value={fields.age}
                  onChangeText={t => setField('age', t)}
                  placeholder="ઉંમર"
                  placeholderTextColor={BESNU.muted}
                  keyboardType="number-pad"
                  style={styles.input}
                />
              </View>
            </View>
          </View>

          <View style={styles.fieldBlock}>
            <Text style={styles.label}>દેવલોક પામ્યાની તિથિ</Text>
            <TextInput
              value={fields.tithi}
              onChangeText={t => setField('tithi', t)}
              placeholder="દેવલોક પામ્યાની તિથિ"
              placeholderTextColor={BESNU.muted}
              style={styles.input}
            />
          </View>

          <View style={styles.fieldBlock}>
            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>ગામનું નામ</Text>
                <TextInput
                  value={fields.village}
                  onChangeText={t => setField('village', t)}
                  placeholder="ગામનું નામ"
                  placeholderTextColor={BESNU.muted}
                  style={styles.input}
                />
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>બેસણાંની તારીખ</Text>
                <View style={styles.inputRowEnd}>
                  <TextInput
                    value={fields.besnuDate}
                    onChangeText={t => setField('besnuDate', t)}
                    placeholder="બેસણાંની તારીખ"
                    placeholderTextColor={BESNU.muted}
                    style={[styles.input, styles.inputInRow]}
                  />
                  <Text style={styles.trailingIcon}>📅</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.fieldBlock}>
            <View style={styles.row}>
              <View style={styles.half}>
                <Text style={styles.label}>પ્રારંભ સમય</Text>
                <View style={styles.inputRowEnd}>
                  <TextInput
                    value={fields.startTime}
                    onChangeText={t => setField('startTime', t)}
                    placeholder="પ્રારંભ સમય"
                    placeholderTextColor={BESNU.muted}
                    style={[styles.input, styles.inputInRow]}
                  />
                  <Text style={styles.trailingIcon}>🕐</Text>
                </View>
              </View>
              <View style={styles.half}>
                <Text style={styles.label}>સમાપ્તિ સમય</Text>
                <View style={styles.inputRowEnd}>
                  <TextInput
                    value={fields.endTime}
                    onChangeText={t => setField('endTime', t)}
                    placeholder="સમાપ્તિ સમય"
                    placeholderTextColor={BESNU.muted}
                    style={[styles.input, styles.inputInRow]}
                  />
                  <Text style={styles.trailingIcon}>🕐</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.fieldBlock}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{checked: fields.telephonic}}
              onPress={() => setField('telephonic', !fields.telephonic)}
              style={({pressed}) => [
                styles.teleRow,
                pressed && styles.pressed,
              ]}>
              <View
                style={[
                  styles.checkbox,
                  fields.telephonic && styles.checkboxOn,
                ]}>
                {fields.telephonic ? (
                  <Text style={styles.checkMark}>✓</Text>
                ) : null}
              </View>
              <Text style={styles.teleLabel}>ટેલિફોનીક</Text>
            </Pressable>
          </View>

          <View style={styles.fieldBlock}>
            <Text style={styles.label}>સરનામું</Text>
            <TextInput
              value={fields.address}
              onChangeText={t => setField('address', t)}
              placeholder="સરનામું"
              placeholderTextColor={BESNU.muted}
              multiline
              textAlignVertical="top"
              style={[styles.input, styles.textArea]}
            />
          </View>

          <View style={styles.fieldBlock}>
            <Text style={styles.label}>લોકેશનની URL</Text>
            <TextInput
              value={fields.locationUrl}
              onChangeText={t => setField('locationUrl', t)}
              placeholder="લોકેશનની URL"
              placeholderTextColor={BESNU.muted}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              style={styles.input}
            />
            <Text style={styles.helper}>{LOCATION_NOTE_GUJ}</Text>
          </View>

          <View style={styles.fieldBlock}>
            <Text style={styles.label}>વર્ણન</Text>
            <View style={styles.descriptionCard}>
              <View style={styles.descriptionHeaderRow}>
                <Text style={styles.descriptionBody}>{DESCRIPTION_TEMPLATE_GUJ}</Text>
                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  style={({pressed}) => [pressed && styles.pressed]}>
                  <Text style={styles.changeLink}>બદલો</Text>
                </Pressable>
              </View>
              <View style={styles.chipsRow}>
                {chipDefs.map(c => (
                  <View key={c.token} style={styles.chipCol}>
                    <View style={styles.chip}>
                      <Text style={styles.chipToken}>{c.token}</Text>
                    </View>
                    <Text style={styles.chipLabel}>{c.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {liGroups.map((group, groupIndex) => (
            <View key={group.id} style={styles.fieldBlock}>
              <Text style={styles.label}>લિ.</Text>
              <View style={styles.liOutline}>
                <TextInput
                  value={group.blockPrefix}
                  onChangeText={t => updateLiPrefix(group.id, t)}
                  placeholder="લિ."
                  placeholderTextColor={BESNU.muted}
                  style={[styles.input, styles.liPrefixInput]}
                />
                {group.senders.map(sender => (
                  <View key={sender.id} style={styles.row}>
                    <TextInput
                      value={sender.name}
                      onChangeText={t =>
                        updateSender(group.id, sender.id, {name: t})
                      }
                      placeholder="લિ. નામ"
                      placeholderTextColor={BESNU.muted}
                      style={[styles.input, styles.inputFlex]}
                    />
                    <TextInput
                      value={sender.mobile}
                      onChangeText={t =>
                        updateSender(group.id, sender.id, {mobile: t})
                      }
                      placeholder="મોબાઈલ નંબર"
                      placeholderTextColor={BESNU.muted}
                      keyboardType="phone-pad"
                      style={[styles.input, styles.inputFlex]}
                    />
                  </View>
                ))}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => addSenderRow(group.id)}
                  style={({pressed}) => [
                    styles.whitePillButton,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={styles.whitePillButtonText}>નવું નામ ઉમેરો</Text>
                </Pressable>
              </View>
              {groupIndex === liGroups.length - 1 ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={addLiGroup}
                  style={({pressed}) => [
                    styles.redAddLi,
                    pressed && styles.pressed,
                  ]}>
                  <Text style={styles.redAddLiText}>+ નવું લિ. ઉમેરો</Text>
                </Pressable>
              ) : null}
            </View>
          ))}

          <View style={styles.previewSection}>
            <Text style={styles.previewTitle}>કાર્ડ પૂર્વદર્શન</Text>
            <AntimYatraCardTemplate
              ref={cardShotRef}
              model={cardModel}
              width={cardWidth}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{busy: savingCard, disabled: savingCard}}
            disabled={savingCard}
            onPress={saveCardToGallery}
            style={({pressed}) => [
              styles.saveButton,
              (pressed || savingCard) && styles.pressed,
              savingCard && styles.saveButtonDisabled,
            ]}>
            {savingCard ? (
              <ActivityIndicator color={BESNU.inputText} />
            ) : (
              <Text style={styles.saveButtonText}>સેવ કરો</Text>
            )}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: BESNU.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: BESNU.header,
    paddingHorizontal: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  headerIconBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    color: '#fff',
    fontSize: rf(22),
    fontWeight: '600',
  },
  headerTitle: {
    color: '#fff',
    fontSize: rf(18),
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    gap: SPACING.md,
  },
  fieldBlock: {
    gap: SPACING.xs,
  },
  label: {
    color: BESNU.inputText,
    fontSize: rf(14),
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: hs(8),
  },
  half: {
    flex: 1,
    gap: SPACING.xs,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: hs(12),
    paddingVertical: hs(10),
    fontSize: rf(14),
    color: BESNU.inputText,
  },
  inputFlex: {
    flex: 1,
  },
  inputInRow: {
    flex: 1,
    borderWidth: 0,
    paddingRight: 4,
    backgroundColor: 'transparent',
  },
  inputRowEnd: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingRight: hs(10),
  },
  trailingIcon: {
    fontSize: rf(16),
  },
  prefixBox: {
    width: hs(52),
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 0,
  },
  prefixText: {
    fontSize: rf(14),
    fontWeight: '700',
    color: BESNU.inputText,
  },
  cameraBox: {
    width: hs(48),
    height: hs(48),
    borderRadius: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  cameraGlyph: {
    fontSize: rf(20),
  },
  textArea: {
    minHeight: hs(100),
  },
  helper: {
    marginTop: SPACING.xs,
    fontSize: rf(12),
    lineHeight: rf(18),
    color: BESNU.inputText,
  },
  teleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: hs(12),
    paddingVertical: hs(12),
  },
  teleLabel: {
    fontSize: rf(15),
    color: BESNU.inputText,
    fontWeight: '500',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: BESNU.outline,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  checkboxOn: {
    backgroundColor: BESNU.outline,
    borderColor: BESNU.outline,
  },
  checkMark: {
    color: '#fff',
    fontSize: rf(14),
    fontWeight: '800',
  },
  descriptionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  descriptionHeaderRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'flex-start',
  },
  descriptionBody: {
    flex: 1,
    fontSize: rf(13),
    lineHeight: rf(20),
    color: BESNU.inputText,
  },
  changeLink: {
    fontSize: rf(14),
    fontWeight: '700',
    color: BESNU.inputText,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    justifyContent: 'space-between',
  },
  chipCol: {
    alignItems: 'center',
    gap: 4,
    minWidth: hs(64),
  },
  chip: {
    backgroundColor: BESNU.chipBg,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  chipToken: {
    color: BESNU.chipText,
    fontSize: rf(12),
    fontWeight: '700',
  },
  chipLabel: {
    fontSize: rf(11),
    color: BESNU.inputText,
  },
  liOutline: {
    borderWidth: 2,
    borderColor: BESNU.outline,
    borderRadius: 12,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  liPrefixInput: {
    alignSelf: 'flex-start',
    minWidth: hs(72),
    maxWidth: '40%',
  },
  whitePillButton: {
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 999,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderWidth: 1,
    borderColor: '#eee',
  },
  whitePillButtonText: {
    fontSize: rf(14),
    fontWeight: '600',
    color: BESNU.inputText,
  },
  redAddLi: {
    marginTop: SPACING.sm,
    alignSelf: 'stretch',
    backgroundColor: BESNU.accentButton,
    borderRadius: 10,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  redAddLiText: {
    color: '#fff',
    fontSize: rf(15),
    fontWeight: '700',
  },
  previewSection: {
    marginTop: SPACING.lg,
    gap: SPACING.sm,
    alignItems: 'center',
  },
  previewTitle: {
    fontSize: rf(16),
    fontWeight: '700',
    color: BESNU.inputText,
    alignSelf: 'flex-start',
  },
  saveButton: {
    marginTop: SPACING.md,
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: SPACING.md,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.75,
  },
  saveButtonText: {
    fontSize: rf(17),
    fontWeight: '700',
    color: BESNU.inputText,
  },
  pressed: {
    opacity: 0.88,
  },
});
