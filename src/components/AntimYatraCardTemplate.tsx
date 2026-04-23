import {forwardRef, type ComponentRef} from 'react';
import {Image, StyleSheet, Text, View, type ViewStyle} from 'react-native';
import type {AntimYatraCardModel} from '../utils/antimCard';
import {rf} from '../utils';

const CARD = {
  border: '#1565C0',
  title: '#0D47A1',
  pill: '#1976D2',
  text: '#111111',
  muted: '#9E9E9E',
  photoBorder: '#90CAF9',
  innerBg: '#FFFFFF',
} as const;

type Props = {
  model: AntimYatraCardModel;
  width: number;
};

export const AntimYatraCardTemplate = forwardRef<ComponentRef<typeof View>, Props>(
  ({model, width}, ref) => {
    const namesLine =
      model.liNames.length > 0 ? model.liNames.join('  •  ') : '…';

    return (
      <View
        ref={ref}
        collapsable={false}
        style={[styles.outerFrame, {width}]}
        accessibilityLabel="Invitation card preview">
        <CornerOrnaments />
        <View style={styles.inner}>
          <Text style={styles.title}>{model.title}</Text>

          <View style={styles.photoBand}>
            <Text style={styles.lamp}>🪔</Text>
            <View style={styles.photoShell}>
              {model.photoUri ? (
                <Image
                  source={{uri: model.photoUri}}
                  style={styles.photo}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Text style={styles.photoPlaceholderText}>ફોટો</Text>
                </View>
              )}
            </View>
            <Text style={styles.lamp}>🪔</Text>
          </View>

          <Text style={styles.roses}>🌹 🌸 🌹</Text>

          <Text style={styles.deceasedName}>{model.deceasedLine}</Text>
          <Text style={styles.detailLine}>{model.detailLine}</Text>

          <View style={styles.divider} />

          {model.bodyParagraphs.map((p, i) => (
            <Text key={i} style={styles.body}>
              {p}
            </Text>
          ))}

          <View style={styles.pillWrap}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>લિ.</Text>
            </View>
          </View>
          <Text style={styles.namesBlock}>{namesLine}</Text>

          <View style={styles.pillWrap}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>સ્થળ</Text>
            </View>
          </View>
          <Text style={styles.venueBlock}>
            {model.venue.length > 0 ? model.venue : '…'}
          </Text>
        </View>
      </View>
    );
  },
);

AntimYatraCardTemplate.displayName = 'AntimYatraCardTemplate';

function CornerOrnaments() {
  const base: ViewStyle = {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: CARD.border,
  };
  return (
    <>
      <View style={[base, styles.cornerTL]} />
      <View style={[base, styles.cornerTR]} />
      <View style={[base, styles.cornerBL]} />
      <View style={[base, styles.cornerBR]} />
    </>
  );
}

const styles = StyleSheet.create({
  outerFrame: {
    alignSelf: 'center',
    backgroundColor: CARD.innerBg,
    borderWidth: 2,
    borderColor: CARD.border,
    borderRadius: 4,
    padding: 10,
    overflow: 'hidden',
  },
  inner: {
    backgroundColor: CARD.innerBg,
    paddingHorizontal: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cornerTL: {
    top: 4,
    left: 4,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 10,
  },
  cornerTR: {
    top: 4,
    right: 4,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 10,
  },
  cornerBL: {
    bottom: 4,
    left: 4,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 10,
  },
  cornerBR: {
    bottom: 4,
    right: 4,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 10,
  },
  title: {
    fontSize: rf(22),
    fontWeight: '800',
    color: CARD.title,
    textAlign: 'center',
    marginBottom: 12,
  },
  photoBand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
  },
  lamp: {
    fontSize: rf(22),
  },
  photoShell: {
    flex: 1,
    maxWidth: 220,
    aspectRatio: 3 / 4,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: CARD.photoBorder,
    overflow: 'hidden',
    backgroundColor: '#E3F2FD',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  photoPlaceholderText: {
    fontSize: rf(16),
    color: CARD.muted,
    fontWeight: '600',
  },
  roses: {
    fontSize: rf(16),
    marginTop: 6,
    marginBottom: 10,
  },
  deceasedName: {
    fontSize: rf(17),
    fontWeight: '800',
    color: CARD.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  detailLine: {
    fontSize: rf(14),
    fontWeight: '700',
    color: CARD.text,
    textAlign: 'center',
    lineHeight: rf(21),
    marginBottom: 10,
  },
  divider: {
    width: '88%',
    height: 2,
    backgroundColor: CARD.border,
    opacity: 0.35,
    borderRadius: 1,
    marginVertical: 8,
  },
  body: {
    fontSize: rf(14),
    fontWeight: '600',
    color: CARD.text,
    textAlign: 'center',
    lineHeight: rf(22),
    marginBottom: 10,
  },
  pillWrap: {
    marginTop: 12,
    marginBottom: 6,
    alignItems: 'center',
  },
  pill: {
    backgroundColor: CARD.pill,
    paddingHorizontal: 22,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pillText: {
    color: '#fff',
    fontSize: rf(14),
    fontWeight: '800',
  },
  namesBlock: {
    fontSize: rf(14),
    fontWeight: '700',
    color: CARD.text,
    textAlign: 'center',
    lineHeight: rf(22),
    marginBottom: 4,
  },
  venueBlock: {
    fontSize: rf(14),
    fontWeight: '700',
    color: CARD.text,
    textAlign: 'center',
    lineHeight: rf(22),
    marginBottom: 8,
  },
});
