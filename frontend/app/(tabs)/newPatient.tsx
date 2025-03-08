import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { useRouter } from "expo-router";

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

    const router = useRouter();

    const handleAddPatient = async () => {
        if (!id || !name || !dob || !phone) {
            Alert.alert("Error", "ID, Name, DOB, and Phone are required.");
            return;
        }

        try {
            const response = await fetch("http://192.168.0.140:5001/patient", {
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
                    longitude
                }),
            });

            const data = await response.json();

            if (response.ok) {
                Alert.alert("Success", "Patient added successfully!");
                router.replace("/(tabs)/patients"); // Redirect to patient list
            } else {
                Alert.alert("Error", data.message);
            }
        } catch (error) {
            console.error("Error adding patient:", error);
            Alert.alert("Error", "Something went wrong. Please try again.");
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>New Patient Registration</Text>

            <TextInput style={styles.input} placeholder="ID (Government Issued)" value={id} onChangeText={setID} />
            <TextInput style={styles.input} placeholder="Full Name" value={name} onChangeText={setName} />
            <TextInput style={styles.input} placeholder="Date of Birth (YYYY-MM-DD)" value={dob} onChangeText={setDob} />
            <TextInput style={styles.input} placeholder="Relative Contact Name" value={relativeName} onChangeText={setRelativeName} />
            <TextInput style={styles.input} placeholder="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
            <TextInput style={styles.input} placeholder="Email (Optional)" value={email} onChangeText={setEmail} keyboardType="email-address" />
            <TextInput style={styles.input} placeholder="Address (Optional)" value={address} onChangeText={setAddress} />
            <TextInput style={styles.input} placeholder="Latitude (Optional)" value={latitude} onChangeText={setLatitude} keyboardType="numeric" />
            <TextInput style={styles.input} placeholder="Longitude (Optional)" value={longitude} onChangeText={setLongitude} keyboardType="numeric" />

            <TouchableOpacity style={styles.button} onPress={handleAddPatient}>
                <Text style={styles.buttonText}>Add Patient</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: "#F5F5F5" },
    title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
    input: { height: 50, borderWidth: 1, borderColor: "#ccc", borderRadius: 8, paddingHorizontal: 15, marginBottom: 10 },
    button: { backgroundColor: "#007BFF", padding: 15, borderRadius: 8, alignItems: "center" },
    buttonText: { color: "#FFF", fontSize: 16, fontWeight: "600" },
});

