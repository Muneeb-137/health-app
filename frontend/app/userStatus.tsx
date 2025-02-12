import { StyleSheet, View, Text } from "react-native";
import { useAuth } from "@/app/context/AuthContext"; 

export default function UserStatusScreen() {
    const { role } = useAuth(); 
    console.log("🔍 Role in UserStatusScreen:", role);

    return (
        <View style={styles.container}>
            
            <Text style={styles.title}>{role}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F5F5F5",
    },
    title: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#333",
    },
});
