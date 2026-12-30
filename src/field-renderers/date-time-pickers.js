/**
 * Date and time field overrides with the platform's own picker.
 *
 * Typing works as in form0-react-native (number keypad, separators added while typing); a
 * button at the right edge opens the native picker from @react-native-community/datetimepicker:
 * a bottom sheet with a spinner on iOS, the system dialog on Android. form0-core stores dates as
 * YYYY-MM-DD and times as HH:MM:SS.
 *
 * Registered in resolver.js and selected in form0.config.js (fieldRenderers).
 */
import React, { useLayoutEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
// One file per icon: Metro ships the whole library when icons come from 'lucide-react-native'.
import Calendar from 'lucide-react-native/dist/esm/icons/calendar';
import Clock from 'lucide-react-native/dist/esm/icons/clock';
import { getFieldComponent, Text, useTheme } from 'form0-react-native';

// The picker opens once the keyboard has closed: typing ends (as when a choice is picked), and a
// picker opened while the keyboard closes is laid out on a resizing window, which flashes.
function afterKeyboardCloses(open) {
  if (typeof Keyboard.isVisible !== 'function' || !Keyboard.isVisible()) {
    open();
    return;
  }
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    subscription.remove();
    clearTimeout(timer);
    open();
  };
  const subscription = Keyboard.addListener('keyboardDidHide', finish);
  const timer = setTimeout(finish, 400);
  Keyboard.dismiss();
}

const pad = (number) => String(number).padStart(2, '0');

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function toDate(value, mode) {
  const now = new Date();
  if (typeof value !== 'string') return now;
  if (mode === 'date') {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : now;
  }
  const match = value.match(/^(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return now;
  const date = new Date(now);
  date.setHours(Number(match[1]), Number(match[2]), Number(match[3] || 0), 0);
  return date;
}

function fromDate(date, mode) {
  return mode === 'date'
    ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
    : `${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
}

function createPickerField(fieldType, mode) {
  const LibraryField = getFieldComponent(fieldType);
  const Icon = mode === 'date' ? Calendar : Clock;

  return function PickerField(props) {
    const { value, onChange, readOnly, inputProps = {}, field } = props;
    const { theme } = useTheme();
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState(() => toDate(value, mode));
    // The sheet is put out of view as it opens, before its first frame, then slides up.
    const sheetOffset = useRef(new Animated.Value(Dimensions.get('window').height)).current;
    useLayoutEffect(() => {
      if (!open || Platform.OS === 'android') return;
      sheetOffset.setValue(Dimensions.get('window').height * 0.5);
      Animated.timing(sheetOffset, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }, [open, sheetOffset]);

    const openPicker = () => {
      setDraft(toDate(value, mode));
      afterKeyboardCloses(() => setOpen(true));
    };
    const commit = (date) => {
      setOpen(false);
      if (date && typeof onChange === 'function') onChange(fromDate(date, mode));
    };

    const picker =
      Platform.OS === 'android' ? (
        open ? (
          <DateTimePicker
            value={draft}
            mode={mode}
            is24Hour
            // onChange is deprecated in @react-native-community/datetimepicker 9.
            onValueChange={(event, date) => commit(date)}
            onDismiss={() => commit(null)}
          />
        ) : null
      ) : (
        <Modal
          visible={open}
          transparent
          animationType="fade"
          onRequestClose={() => setOpen(false)}
        >
          <Pressable
            style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.35)' }}
            onPress={() => setOpen(false)}
          >
            <AnimatedPressable
              onPress={(event) => event.stopPropagation()}
              style={{
                transform: [{ translateY: sheetOffset }],
                backgroundColor: theme.color.background,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                paddingHorizontal: 16,
                paddingTop: 8,
                paddingBottom: 32,
              }}
            >
              <View
                style={{
                  alignSelf: 'center',
                  width: 40,
                  height: 5,
                  borderRadius: 3,
                  marginBottom: 8,
                  backgroundColor: theme.color.borderStrong || theme.color.border,
                }}
              />
              <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44 }}>
                <Text style={{ flex: 1, fontWeight: '700', color: theme.color.foreground }}>
                  {field?.label || (mode === 'date' ? 'Date' : 'Time')}
                </Text>
                <Pressable accessibilityRole="button" onPress={() => commit(draft)} hitSlop={8}>
                  <Text style={{ color: theme.color.primary, fontWeight: '600' }}>Done</Text>
                </Pressable>
              </View>
              <DateTimePicker
                value={draft}
                mode={mode}
                display="spinner"
                is24Hour
                onValueChange={(event, date) => date && setDraft(date)}
                textColor={theme.color.foreground}
              />
            </AnimatedPressable>
          </Pressable>
        </Modal>
      );

    return (
      <View style={{ justifyContent: 'center' }}>
        <LibraryField
          {...props}
          // Room for the picker button at the right edge.
          inputProps={{ ...inputProps, style: [inputProps.style, { paddingRight: 52 }] }}
        />
        {readOnly ? null : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={mode === 'date' ? 'Choose a date' : 'Choose a time'}
            onPress={openPicker}
            hitSlop={6}
            style={({ pressed }) => ({
              position: 'absolute',
              right: 6,
              width: 40,
              height: 40,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 8,
              backgroundColor: pressed ? theme.color.fillPress || theme.color.section : 'transparent',
            })}
          >
            <Icon size={20} color={theme.color.icon} strokeWidth={2} />
          </Pressable>
        )}
        {picker}
      </View>
    );
  };
}

export const DateFieldNative = createPickerField('DateField', 'date');
export const TimeFieldNative = createPickerField('TimeField', 'time');
