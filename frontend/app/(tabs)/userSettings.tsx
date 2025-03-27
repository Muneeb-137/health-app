import React from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "expo-router";

export default function UserSettings() {
    const router = useRouter();
    // const { user } = useAuth(); // ✅ Use user object from context
    // const role = user?.role?.toLowerCase(); // safely access role
    const {role} = useAuth();

    return (
        <ThemedView style={styles.container}>

            {/* Logout Button */}
            <TouchableOpacity style={styles.button} onPress={() => router.push("/")}>
                <Text style={styles.buttonText}>Logout</Text>
            </TouchableOpacity>

            {/* Only clinical and admin can add users or manage questionnaires */}
            {/* {(role === "admin" || role === "clinical") && (
                <>
                    <TouchableOpacity style={styles.button} onPress={() => router.push("/newUser")}>
                        <Text style={styles.buttonText}>Add New User</Text>
                    </TouchableOpacity>

                    {role === "admin" && (
                        <TouchableOpacity
                            style={styles.button}
                            onPress={() => router.push("/adminQuestionnaire")}
                        >
                            <Text style={styles.buttonText}>Manage Questionnaire</Text>
                        </TouchableOpacity>
                    )}
                </>
            )} */}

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

            {/* Everyone can change password */}
            <TouchableOpacity
                style={styles.button}
                onPress={() => router.push("/changePassword")}
            >
                <Text style={styles.buttonText}>Change Password</Text>
            </TouchableOpacity>

            {/* Everyone can check user status */}
            <TouchableOpacity
                style={styles.button}
                onPress={() => router.push("/userStatus")}
            >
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
