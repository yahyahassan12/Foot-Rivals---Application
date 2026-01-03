import AsyncStorage from '@react-native-async-storage/async-storage'

export const testStorage = async () => {
  try {
    // Test writing
    await AsyncStorage.setItem('test_key', 'test_value')
    
    // Test reading
    const value = await AsyncStorage.getItem('test_key')
    console.log('Storage test - read value:', value)
    
    // Clean up
    await AsyncStorage.removeItem('test_key')
    return true
  } catch (error) {
    console.error('Storage test failed:', error)
    return false
  }
} 