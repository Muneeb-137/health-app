import { StyleSheet } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';

export default function WelcomeScreen() {
    const router = useRouter();

    return (
        <ThemedView style={styles.container}>
            <ThemedText type="title">Welcome!</ThemedText>
            <ThemedText>a nice description goes here</ThemedText>

            <TouchableOpacity
                style={styles.loginButton}
                onPress={() => router.push("/login")} // Navigates to the Login screen
            >
                <ThemedText type="defaultSemiBold" style={styles.loginButtonText}>
                    Login
                </ThemedText>
            </TouchableOpacity>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    loginButton: {
        marginTop: 20,
        backgroundColor: '#007BFF',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    loginButtonText: {
        color: '#FFF',
    },
});