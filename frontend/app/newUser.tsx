import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { ThemedView } from "@/components/ThemedView";
const API_BASE_URL = "http://34.130.194.116:5001";


export default function NewUserScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("clinical"); // default to clinical
  const router = useRouter();

  const handleAddUser = async () => {
    if (!name || !email || !password || !role) {
      Alert.alert("Error", "All fields are required.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Success", "New user created.");
        setName("");
        setEmail("");
        setPassword("");
        setRole("clinical");
        router.back(); // go back to settings or wherever you came from
      } else {
        Alert.alert("Error", data.message || "Could not create user.");
      }
    } catch (error) {
      console.error("Add user error:", error);
      Alert.alert("Error", "Something went wrong.");
    }
  };

  return (
    <ThemedView style={styles.container}>
      <Text style={styles.header}>Add New Staff</Text>

      <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />

      {/* Simple role switch */}
      <View style={styles.roleButtons}>
        <TouchableOpacity onPress={() => setRole("clinical")} style={[styles.roleButton, role === "clinical" && styles.selected]}>
          <Text style={styles.roleText}>Clinical</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setRole("non-clinical")} style={[styles.roleButton, role === "non-clinical" && styles.selected]}>
          <Text style={styles.roleText}>Non-Clinical</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={handleAddUser}>
        <Text style={styles.submitText}>Add New Staff</Text>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  header: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  input: {
    width: "100%",
    height: 50,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  roleButtons: { flexDirection: "row", justifyContent: "space-between", marginBottom: 20 },
  roleButton: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#007BFF",
    marginHorizontal: 5,
  },
  selected: { backgroundColor: "#007BFF" },
  roleText: { color: "#fff", fontWeight: "600" },
  submitButton: {
    backgroundColor: "#007BFF",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
