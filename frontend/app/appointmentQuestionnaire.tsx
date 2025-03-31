import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import axios from "axios";
const API_BASE_URL = "http://34.130.194.116:5001";


type Option = {
  optionID: string;
  optionText: string;
};

type Question = {
  questionid: string;
  questiontext: string;
  options: Option[];
  requiresfollowup: boolean;
  parentquestionid: string | null;
  category: string | null;
  secondaryQuestions?: Question[]; // Array of secondary questions
};

type Answer = {
  questionid: string;
  selectedoption: string;
};

export default function AppointmentQuestionnaireScreen() {
  const { appointmentID } = useLocalSearchParams();
  const [questions, setQuestions] = useState<Record<string, Question[]>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (appointmentID) fetchData();
  }, [appointmentID]);

  // Function to fetch questions and previously saved answers
  const fetchData = async () => {
    try {
      // Fetch questions and answers in parallel
      const [qRes, aRes] = await Promise.all([
        axios.get<Question[]>(`${API_BASE_URL}/questionnaire/questions`),
        axios.get<Answer[]>(`${API_BASE_URL}/appointments/${appointmentID}/answers`),
      ]);
  
      const ans: Record<string, string> = {};
      aRes.data.forEach(({ questionid, selectedoption }) => {
        ans[questionid] = selectedoption;
      });
      console.log("Loaded saved answers:", ans); // DEBUGGING
      setAnswers(ans); 

      const questionsById: Record<string, Question> = {};
      qRes.data.forEach((q) => (questionsById[q.questionid] = { ...q, secondaryQuestions: [] }));
  
      const categorized: Record<string, Question[]> = {};
  
      qRes.data.forEach((q) => {
        // Link secondary questions to their parent
        if (q.parentquestionid) {
          questionsById[q.parentquestionid]?.secondaryQuestions?.push(q);
        } else if (q.category) {
          // Add primary questions to category
          if (!categorized[q.category]) categorized[q.category] = [];
          categorized[q.category].push(questionsById[q.questionid]);
        }
      });
  
      setQuestions(categorized); 
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Failed to load data"); 
    } finally {
      setLoading(false);
    }
  };
  
  const handleSelect = async (questionID: string, optionID: string) => {
    // Update local state
    const updatedAnswers = { ...answers, [questionID]: optionID };
    setAnswers(updatedAnswers);
    console.log(`Saving answer: Question ${questionID}, Option ${optionID}`); // DEBUGGING

    try {
      // Send answer to backend to save
      await axios.post(`${API_BASE_URL}/appointments/${appointmentID}/answers`, {
        answers: [{ questionID, selectedOption: optionID }],
      });
      console.log(`Answer saved: Question ${questionID}, Option ${optionID}`); // DEBUGGING
    } catch (error) {
      console.error("Failed to save answer:", error);
      Alert.alert("Error", "Failed to save answer.");
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#007BFF" style={{ flex: 1 }} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Appointment Questionnaire Form</Text>

      {/* Loop over each category */}
      {Object.entries(questions).map(([category, primaries]) => (
        <View key={category} style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>{category}</Text>

          {/* Loop over each primary question */}
          {primaries.map((primary) => {
            const selectedPrimaryOption = primary.options.find(
              (o) => o.optionID === answers[primary.questionid]
            );
            const isPrimaryYes = selectedPrimaryOption?.optionText === "Yes";

            return (
              <View key={primary.questionid} style={styles.questionGroup}>
                <Text style={styles.questionText}>{primary.questiontext}</Text>

                {primary.options.map((opt) => (
                  <TouchableOpacity
                    key={opt.optionID}
                    style={[
                      styles.optionButton,
                      answers[primary.questionid] === opt.optionID && styles.selectedOption,
                    ]}
                    onPress={() => handleSelect(primary.questionid, opt.optionID)}
                  >
                    <Text style={styles.optionText}>{opt.optionText}</Text>
                  </TouchableOpacity>
                ))}

                {isPrimaryYes &&
                  primary.secondaryQuestions?.map((sec) => (
                    <View key={sec.questionid} style={styles.secondaryQuestion}>
                      <Text style={styles.secondaryText}>{sec.questiontext}</Text>

                      {sec.options.map((opt) => (
                        <TouchableOpacity
                          key={opt.optionID}
                          style={[
                            styles.optionButton,
                            answers[sec.questionid] === opt.optionID && styles.selectedOption,
                          ]}
                          onPress={() => handleSelect(sec.questionid, opt.optionID)}
                        >
                          <Text style={styles.optionText}>{opt.optionText}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ))}
              </View>
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#007BFF",
  },
  sectionContainer: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 10,
    color: "#007BFF",
  },
  questionGroup: {
    marginBottom: 20,
  },
  questionText: {
    fontSize: 16,
    marginVertical: 8,
    fontWeight: "600",
  },
  optionButton: {
    padding: 10,
    marginVertical: 4,
    borderRadius: 10,
    backgroundColor: "#DCDCDC",
  },
  selectedOption: {
    backgroundColor: "#007BFF",
  },
  optionText: {
    color: "#fff",
    fontWeight: "500",
  },
  secondaryQuestion: {
    marginTop: 12,
    paddingLeft: 16,
    paddingVertical: 8,
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
  },
  secondaryText: {
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 6,
  },
});
