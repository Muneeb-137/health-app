import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { ScrollView } from "react-native";
const API_BASE_URL = "http://34.130.194.116:5001";

let SpeechRecognition: any;
let useSpeechRecognition: any;
const isWeb = Platform.OS === "web";

if (isWeb) {
  SpeechRecognition = require("react-speech-recognition").default;
  useSpeechRecognition = require("react-speech-recognition").useSpeechRecognition;
}

export default function NewPatientScreen() {
  const [id, setID] = useState("");
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [relativeName, setRelativeName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [activeField, setActiveField] = useState<string | null>(null);

  const router = useRouter();

  const { transcript, listening, resetTranscript } = isWeb
    ? useSpeechRecognition()
    : { transcript: "", listening: false, resetTranscript: () => {} };

  useEffect(() => {
    if (isWeb && !listening && activeField) {
      let processed = transcript;
      if (["id", "phone"].includes(activeField)) {
        processed = numberWordsToDigits(transcript); // 👈 convert to digits
      }

      switch (activeField) {
        case "id": setID(processed); break;
        case "name": setName(transcript); break;
        case "relativeName": setRelativeName(transcript); break;
        case "phone": setPhone(processed); break;
        case "address": setAddress(transcript); break;
      }
      setActiveField(null);
      resetTranscript();
    }
  }, [listening]);

  const numberWordsToDigits = (words: string): string => {
    const wordMap: { [key: string]: string } = {
      zero: "0", one: "1", two: "2", three: "3", four: "4",
      five: "5", six: "6", seven: "7", eight: "8", nine: "9"
    };

    return words
      .toLowerCase()
      .split(/\s+/)
      .map(word => wordMap[word] ?? "")
      .join("");
  };

  const handleMicPress = (field: string) => {
    if (!isWeb) return;
    setActiveField(field);
    resetTranscript();
    SpeechRecognition.startListening({ continuous: false });
  };

  const renderVoiceInput = (
    value: string,
    onChangeText: (text: string) => void,
    placeholder: string,
    field: string,
    keyboardType: "default" | "numeric" | "email-address" | "phone-pad" = "default"
  ) => (
    <View style={styles.voiceInputContainer}>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
      />
      {isWeb && (
        <TouchableOpacity onPress={() => handleMicPress(field)} style={styles.micButton}>
          <Ionicons name="mic" size={24} color="#007BFF" />
        </TouchableOpacity>
      )}
    </View>
  );

  const handleAddPatient = async () => {
    if (!id || !name || !dob || !phone) {
      Alert.alert("Error", "ID, Name, DOB, and Phone are required.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/patient`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          name,
          dob,
          relative_name: relativeName,
          phone,
          email,
          address,
          latitude,
          longitude,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Success", "Patient added successfully!");
        router.replace("/(tabs)/patients");
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (error) {
      console.error("Error adding patient:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <Text style={styles.title}>New Patient Registration</Text>
        {renderVoiceInput(id, setID, "ID (Government Issued)", "id", "numeric")}
        {renderVoiceInput(name, setName, "Full Name", "name")}
        <TextInput
          style={styles.input}
          placeholder="Date of Birth (YYYY-MM-DD)"
          value={dob}
          onChangeText={setDob}
        />
        {renderVoiceInput(relativeName, setRelativeName, "Relative Contact Name", "relativeName")}
        {renderVoiceInput(phone, setPhone, "Phone Number", "phone", "phone-pad")}
        <TextInput
          style={styles.input}
          placeholder="Email (Optional)"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        {renderVoiceInput(address, setAddress, "Address (Optional)", "address")}
        <TextInput
          style={styles.input}
          placeholder="Latitude (Optional)"
          value={latitude}
          onChangeText={setLatitude}
          keyboardType="numeric"
        />
        <TextInput
          style={styles.input}
          placeholder="Longitude (Optional)"
          value={longitude}
          onChangeText={setLongitude}
          keyboardType="numeric"
        />
  
        <TouchableOpacity style={styles.button} onPress={handleAddPatient}>
          <Text style={styles.buttonText}>Add Patient</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingBottom: 40,
  },
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F5F5F5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  voiceInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  micButton: {
    marginLeft: 10,
    padding: 10,
  },
  button: {
    backgroundColor: "#007BFF",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
