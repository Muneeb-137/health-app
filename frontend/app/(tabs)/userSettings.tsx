import React from "react"; 

import { StyleSheet, View, Text, Image, TouchableOpacity } from "react-native";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "expo-router";

export default function UserSettings() {
    const router = useRouter();
    const {role} = useAuth();

    return (
        <ThemedView style={styles.container}>


            {/* Logout Button */}
            <TouchableOpacity style={styles.button} onPress={() => router.push("/")}>
                <Text style={styles.buttonText}>Logout</Text>
            </TouchableOpacity>

        {role?.toLowerCase() === "admin" && (
            <>
                <TouchableOpacity style={styles.button} onPress={() => router.push("/newUser")}>
                    <Text style={styles.buttonText}>Add New User</Text>
                </TouchableOpacity>
            
                <TouchableOpacity
                    style={styles.button}
                    onPress={() => router.push("/adminQuestionnaire")}
                >
                <Text style={styles.buttonText}>Manage Questionnaire</Text>
                </TouchableOpacity>
            </>
        )}

<TouchableOpacity
  style={styles.button}
  onPress={() => router.push("/changePassword")}
>
  <Text style={styles.buttonText}>Change Password</Text>
</TouchableOpacity>


            
            <TouchableOpacity style={styles.button} onPress={() => router.push("/userStatus")}>
                <Text style={styles.buttonText}>User Status</Text>
            </TouchableOpacity>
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
        marginBottom: 15,
    },
    buttonText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "600",
    },
});
