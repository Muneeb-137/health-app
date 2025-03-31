import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
const API_BASE_URL = "http://34.130.194.116:5001";

export default function NewAppointmentScreen() {
  const { patientID } = useLocalSearchParams();
  const router = useRouter();

  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [healthConcern, setHealthConcern] = useState("");
  const [preferredContactMethod, setPreferredContactMethod] = useState("");
  const [physicians, setPhysicians] = useState<any[]>([]);
  const [selectedPhysician, setSelectedPhysician] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/users`)
      .then(res => res.json())
      .then(users => {
        const filtered = users.filter((u: any) => u.role.toLowerCase().includes("health"));
        setPhysicians(filtered);
      });
  }, []);

  const handleSubmit = async () => {
    if (!selectedPhysician || !date || !healthConcern || !preferredContactMethod) {
      Alert.alert("Error", "Please fill out all fields.");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientID,
          physicianID: selectedPhysician,
          appointmentDateTime: date.toISOString(),
          healthConcern,
          preferredContactMethod,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        Alert.alert("Success", "Appointment created!");
        router.replace("/(tabs)/patients"); // Redirect back to patient list
      } else {
        Alert.alert("Error", data.message || "Failed to create appointment.");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add New Appointment</Text>

      <TouchableOpacity onPress={() => setShowPicker(true)} style={styles.pickerButton}>
        <Text style={styles.pickerText}>
          {date.toLocaleString()}
        </Text>
      </TouchableOpacity>

      {showPicker && (
  <DateTimePicker
    value={date}
    mode="datetime"
    display="default"
    onChange={(_: unknown, selectedDate?: Date) => {
      const currentDate = selectedDate || date;
      setShowPicker(false);
      setDate(currentDate);
    }}
  />
)}

      <TextInput
        style={styles.input}
        placeholder="Health Concern"
        value={healthConcern}
        onChangeText={setHealthConcern}
      />

      <TextInput
        style={styles.input}
        placeholder="Preferred Contact Method"
        value={preferredContactMethod}
        onChangeText={setPreferredContactMethod}
      />

      <Text style={styles.label}>Select Physician</Text>
      {physicians.map((doc) => (
        <TouchableOpacity
          key={doc.userid}
          style={[
            styles.optionButton,
            selectedPhysician === doc.userid && styles.selected,
          ]}
          onPress={() => setSelectedPhysician(doc.userid)}
        >
          <Text style={styles.optionText}>{doc.name}</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitText}>Create Appointment</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  pickerButton: {
    backgroundColor: "#E0E0E0",
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  pickerText: { fontSize: 16 },
  input: {
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CCC",
    marginBottom: 15,
  },
  label: { fontWeight: "bold", marginBottom: 8 },
  optionButton: {
    backgroundColor: "#E0E0E0",
    padding: 10,
    marginBottom: 8,
    borderRadius: 6,
  },
  selected: {
    backgroundColor: "#007BFF",
  },
  optionText: { color: "#000" },
  submitButton: {
    backgroundColor: "#28a745",
    padding: 14,
    borderRadius: 8,
    marginTop: 10,
    alignItems: "center",
  },
  submitText: { color: "#FFF", fontSize: 16, fontWeight: "bold" },
});
