import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
} from "react-native";
import { ThemedView } from "@/components/ThemedView";
import { useEffect, useState } from "react";
import React from "react";
import SearchBar from "@/components/SearchBar";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native"; // For auto refreshing
const API_BASE_URL = "http://34.130.194.116:5001";

export default function HomeScreen() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedPatient, setExpandedPatient] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const router = useRouter(); //defines router

  //Assigning type to Patient
  type Patient = {
    patientid: string;
    name: string;
    dob: string;
  };

    const fetchPatients = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/patient`);
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        
        const json: Patient[] = await response.json();
        setPatients(json);
        setSearchResults(json); // Update search results instantly
      } catch (error) {
        console.error("Error fetching patients:", error);
      } finally {
        setLoading(false);
      }
    };

    // Re-fetch patients every time the screen is focused
    useFocusEffect(
      React.useCallback(() => {
        fetchPatients();
      }, [])
    );

  // Toggle patient details visibility
  const togglePatientDetails = (id: string) => {
    setExpandedPatient(expandedPatient === id ? null : id);
  };

  //
  const searchDeals = (searchTerms: string) => {
    if (!searchTerms) {
      setSearchResults(patients);
    } else {
      const filteredPatients = patients.filter((patients) =>
        patients.name.toLowerCase().includes(searchTerms.toLowerCase())
      );
      setSearchResults(filteredPatients);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <Text style={styles.welcomeText}>Existing Patients</Text>
      <Text style={styles.subText}>Browse through all previous patients.</Text>

      {/* SEARCH BAR */}
      <View>
        <SearchBar searchDeals={searchDeals} />
        <Text style={styles.subText}>
          Displaying {searchResults.length} results
        </Text>

        <FlatList
          data={searchResults}
          keyExtractor={(item) => item.patientid.toString()}
          renderItem={({ item }) => (
            <View style={styles.patientCard}>
              {/* Patient Name (Clickable) */}
              <TouchableOpacity
                onPress={() => togglePatientDetails(item.patientid)}
                style={styles.patientHeader}
              >
                <Text style={styles.patientName}>{item.name}</Text>
                <Text style={styles.toggleText}>
                  {expandedPatient === item.patientid ? "▲" : "▼"}
                </Text>
              </TouchableOpacity>

              {/* Collapsible Patient Details */}
              {expandedPatient === item.patientid && (
                <View style={styles.patientDetails}>
                  <Text style={styles.detailText}>DOB: {item.dob}</Text>
                  <Text style={styles.detailText}>ID: {item.patientid}</Text>
                         
                         {/* Button to View Appointments */}
                         <TouchableOpacity
                    style={styles.button}
                    onPress={() =>
                      router.push(`/appointments?patientID=${item.patientid}`)
                    }
                  >
                    <Text style={styles.buttonText}>View Appointments</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                  style={styles.button}
                  onPress={() =>
                  router.push(`/newAppointment?patientID=${item.patientid}`)
                    }
                  >
                    <Text style={styles.buttonText}>Add Appointment</Text>
                  </TouchableOpacity>

                </View>
              )}
            </View>
          )}
        />
      </View>
    </ThemedView>
  );
}

//STYLING
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    paddingHorizontal: 20,
    paddingVertical: 80,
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
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  patientCard: {
    width: 300,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
  },
  patientHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  patientName: { fontSize: 18, fontWeight: "bold" },
  toggleText: { fontSize: 16, color: "#007bff" },
  patientDetails: { marginTop: 10, paddingLeft: 10 },
  detailText: { fontSize: 16, color: "#555" },
});
