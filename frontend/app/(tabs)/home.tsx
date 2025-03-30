import { StyleSheet, View, Text, Image, TouchableOpacity } from "react-native";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "expo-router";
import { Link } from "expo-router";

export default function HomeScreen() {
  const { logout } = useAuth();
  const { role } = useAuth();

  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.replace("/"); // Navigates to Welcome Page
  };

  const goToDashboard = () => {
    router.push("/admin/dashboard");
  };

  return (
    <ThemedView style={styles.container}>
      <Image
        style={styles.image}
        source={{
          uri: "https://cdn4.iconfinder.com/data/icons/medical-and-health-2-5/512/96-512.png",
        }}
      />
      <Text style={styles.welcomeText}>Welcome Back!</Text>
      <Text style={styles.subText}>You are successfully logged in.</Text>

      <TouchableOpacity style={styles.button} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
      {role === "admin" && (
        <TouchableOpacity style={styles.button} onPress={goToDashboard}>
          <Text style={styles.buttonText}>Go to Admin Dashboard</Text>
        </TouchableOpacity>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 20,
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  subText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 30,
  },
  button: {
    backgroundColor: "#007BFF",
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 8,
    elevation: 2,
    margin: 10,
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
