import { useAuth } from "@/app/context/AuthContext";
import { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
const API_BASE_URL = "http://34.130.194.116:5001";


interface HealthCamp {
  campid: number;
  location: string;
  date: string;
}

export default function UserStatusScreen() {
  const { role, name, userID } = useAuth();
  const [camps, setCamps] = useState<HealthCamp[]>([]);

  useEffect(() => {
    console.log("Auth Data → userID:", userID, "| role:", role, "| name:", name);
    const fetchCamps = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/user/camps/${userID}`);
        const data = await response.json();
        setCamps(data);
      } catch (error) {
        console.error("Failed to fetch health camps:", error);
      }
    };

    if (userID && role === "Staff") {
      fetchCamps();
    }
  }, [userID, role]);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Welcome, {name}!</Text>
      <Text style={styles.role}>Role: {role}</Text>

      {role === "Staff" ? (
        <>
          <Text style={styles.subtitle}>Assigned Health Camps:</Text>
          {camps.length > 0 ? (
            <FlatList
              data={camps}
              keyExtractor={(item) => item.campid.toString()}
              renderItem={({ item }) => (
                <Text style={styles.campText}>
                  📍 {item.location} on {item.date}
                </Text>
              )}
            />
          ) : (
            <Text style={styles.campText}>No assignments found.</Text>
          )}
        </>
      ) : (
        <Text style={styles.subtitle}>
          
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#F5F5F5",
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  role: {
    fontSize: 20,
    marginBottom: 20,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },
  campText: {
    fontSize: 16,
    paddingVertical: 4,
  },
});
