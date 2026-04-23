import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {BesnuFormScreen, DetailsScreen, HomeScreen} from '../screens';
import type {RootStackParamList} from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerBackButtonDisplayMode: 'minimal',
        animation: 'default',
      }}>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={({route}) => ({
          title: route.params?.title ?? 'Details',
        })}
      />
      <Stack.Screen
        name="BesnuForm"
        component={BesnuFormScreen}
        options={{headerShown: false}}
      />
    </Stack.Navigator>
  );
}
