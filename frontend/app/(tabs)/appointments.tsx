import React, { useState, useEffect } from "react";
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import axios from "axios";
import { Collapsible } from "@/components/Collapsible";


// outlines the structure of each appointment object coming from the server.
type Appointment = {
  appointmentID: string;
  appointmentDateTime: string;
  physicianName: string;
  healthConcern: string;
  preferredContactMethod: string;
};

const AppointmentsScreen = () => {
  // Retrieves query parameters from the URL using expo-router's hook
  const params = useLocalSearchParams();
  const patientID = typeof params.patientID === "string" ? params.patientID : "";

 // Local state to store appointments data and a loading flag
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  // useEffect hook to fetch appointments once the patientID is available
  useEffect(() => {
    if (patientID) {
      fetchAppointments();
    }
  }, [patientID]);

// Async function to fetch appointments from the server based on patientID
  const fetchAppointments = async () => {
    try {
      // Sends GET request to the server endpoint for appointments of the patient
      const response = await axios.get<Appointment[]>(`http://192.168.0.140:5001/appointments/${patientID}`);
      console.log("Fetched Appointments:", response.data);

      // Clean the response data to ensure all fields have a valid value
      const cleanedData: Appointment[] = response.data.map((item) => ({
        appointmentID: item?.appointmentID ?? "N/A",
        appointmentDateTime: item?.appointmentDateTime
          ? new Date(item.appointmentDateTime).toISOString()
          : "",
        physicianName: item?.physicianName ?? "Unknown",
        healthConcern: item?.healthConcern ?? "N/A",
        preferredContactMethod: item?.preferredContactMethod ?? "N/A",
      }));
// Update state with the cleaned appointments data and set loading to false.
      setAppointments(cleanedData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      setLoading(false);
    }
  };

  return (
    // Main container for the screen. 
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#007AFF" />
      ) : (
        <FlatList
          contentContainerStyle={styles.flatListContainer}
          data={appointments}
          keyExtractor={(item) => item.appointmentID}
          renderItem={({ item }: { item: Appointment }) => {
            let formattedDate = "Invalid Date";
            if (item.appointmentDateTime) {
              const appointmentDate = new Date(item.appointmentDateTime);
              if (!isNaN(appointmentDate.getTime())) {
                formattedDate = appointmentDate.toLocaleString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                });
              }
            }

            return (
              <View style={styles.collapsibleWrapper}>
                <Collapsible
                  title={`Appointment on ${formattedDate}`}
                  headerStyle={styles.appointmentsHeader}
                  contentStyle={styles.appointmentsContent}
                >
                  <Text style={styles.text}>Appointment ID: {item.appointmentID}</Text>
                  <Text style={styles.text}>Physician: {item.physicianName}</Text>
                  <Text style={styles.text}>Date & Time: {formattedDate}</Text>
                  <Text style={styles.text}>Health Concern: {item.healthConcern}</Text>
                  <Text style={styles.text}>Preferred Contact: {item.preferredContactMethod}</Text>
                </Collapsible>
              </View>
            );
          }}
        />
      )}
    </View>
  );
};
// Define styling for the AppointmentsScreen and its child components
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  flatListContainer: {
    width: "100%",
    alignItems: "center",
  },
  collapsibleWrapper: {
    width: "90%",
    marginVertical: 8,
  },
  appointmentsHeader: {
    backgroundColor: "#28a745", // Green header for appointments
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  appointmentsContent: {
    backgroundColor: "#ffffff",
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#28a745",
  },
  text: {
    fontSize: 16,
    color: "#333",
    marginVertical: 4,
  },
});

export default AppointmentsScreen;

