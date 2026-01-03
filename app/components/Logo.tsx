import { View, Image, StyleSheet } from 'react-native'

export function Logo({ size = 'large' }: { size?: 'small' | 'large' }) {
  return (
    <View style={styles.container}>
      <Image 
        source={require('../../assets/logo1.png')} 
        style={[
          styles.logo,
          size === 'small' ? styles.smallLogo : styles.largeLogo
        ]}
        resizeMode="contain"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 'auto',
  },
  smallLogo: {
    height: 80,
    width: 80,
  },
  largeLogo: {
    height: 150,
    width: 150,
  },
}) 