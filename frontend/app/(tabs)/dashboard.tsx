import React from "react";
import { View, StyleSheet } from "react-native";
import { WebView } from "react-native-webview";

const DashboardTab = () => {
  return (
    <View style={styles.container}>
      <WebView
        source={{
          uri: "https://e686-2607-fea8-2829-f000-115-73c5-854-932d.ngrok-free.app/metabase/public/dashboard/81c1e50c-40d9-4589-864a-2a076b90a534",
        }}
        style={{ flex: 1 }}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default DashboardTab;
