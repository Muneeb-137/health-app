import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import axios from 'axios';
const API_BASE_URL = "http://34.130.194.116:5001";

type Option = {
  optionID: string;
  optionText: string;
};

type Question = {
  questionid: string;
  category: string;
  questiontext: string;
  requiresfollowup: boolean;
  options: Option[];
};

export default function AdminQuestionnaire() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newOptions, setNewOptions] = useState('');
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [category, setCategory] = useState('Ophthalmology History'); // Default category
  const [requiresFollowUp, setRequiresFollowUp] = useState(false);

  // Fetch existing questions
  const fetchQuestions = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/questionnaire/questions`);
      setQuestions(res.data);
    } catch (error) {
      console.error('Error fetching questions:', error);
      Alert.alert('Error', 'Failed to load questions.');
    }
  };

  // Add or Update a Question
  const handleSaveQuestion = async () => {
    const optionsArray = newOptions.split(',').map((opt) => opt.trim()).filter(Boolean);
    if (!newQuestionText || optionsArray.length === 0) {
      Alert.alert('Error', 'Please fill question and options.');
      return;
    }

    try {
      if (editingQuestion) {
        // Update existing question
        await axios.put(`${API_BASE_URL}/questionnaire/questions/${editingQuestion.questionid}`, {
          questionText: newQuestionText,
          requiresFollowUp,
          options: optionsArray,
        });
        Alert.alert('Updated', 'Question updated successfully.');
      } else {
        // Create new question
        await axios.post(`${API_BASE_URL}/questionnaire/questions`, {
          category,
          questionText: newQuestionText,
          requiresFollowUp,
          options: optionsArray,
        });
        Alert.alert('Success', 'New question added.');
      }

      setNewQuestionText('');
      setNewOptions('');
      setEditingQuestion(null);
      fetchQuestions(); // Refresh list
    } catch (error) {
      console.error('Error saving question:', error);
      Alert.alert('Error', 'Failed to save question.');
    }
  };

  // Delete a question
  const handleDelete = async (id: string) => {
    Alert.alert('Confirm', 'Are you sure you want to delete this question?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await axios.delete(`${API_BASE_URL}/questionnaire/questions/${id}`);
            Alert.alert('Deleted', 'Question removed successfully.');
            fetchQuestions(); // Refresh list
          } catch (error) {
            console.error('Error deleting question:', error);
            Alert.alert('Error', 'Failed to delete question.');
          }
        },
      },
    ]);
  };

  // Load question for editing
  const handleEdit = (question: Question) => {
    setEditingQuestion(question);
    setNewQuestionText(question.questiontext);
    setNewOptions(question.options.map((opt) => opt.optionText).join(', '));
    setCategory(question.category);
    setRequiresFollowUp(question.requiresfollowup);
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  return (
    <FlatList
      ListHeaderComponent={
        <View style={styles.container}>
          <Text style={styles.title}>Admin Questionnaire Manager</Text>

          <TextInput
            style={styles.input}
            placeholder="Question Text"
            value={newQuestionText}
            onChangeText={setNewQuestionText}
          />

          <TextInput
            style={styles.input}
            placeholder="Options (comma separated)"
            value={newOptions}
            onChangeText={setNewOptions}
          />

          <TextInput
            style={styles.input}
            placeholder="Category (e.g., Ophthalmology History)"
            value={category}
            onChangeText={setCategory}
          />

          <TouchableOpacity
            style={[styles.button, requiresFollowUp && styles.buttonActive]}
            onPress={() => setRequiresFollowUp(!requiresFollowUp)}
          >
            <Text style={styles.buttonText}>
              {requiresFollowUp ? 'Requires Follow-Up: Yes' : 'Requires Follow-Up: No'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.saveButton} onPress={handleSaveQuestion}>
            <Text style={styles.saveButtonText}>
              {editingQuestion ? 'Update Question' : 'Add New Question'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.sectionTitle}>Existing Questions</Text>
        </View>
      }
      contentContainerStyle={{ padding: 20 }}
      data={questions}
      keyExtractor={(item) => item.questionid}
      renderItem={({ item }) => (
        <View style={styles.questionCard}>
          <Text style={styles.questionText}>{item.questiontext}</Text>
          {item.options.map((opt) => (
            <Text key={opt.optionID} style={styles.optionText}>• {opt.optionText}</Text>
          ))}

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.editButton} onPress={() => handleEdit(item)}>
              <Text style={styles.actionText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item.questionid)}>
              <Text style={styles.actionText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: 10 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { backgroundColor: '#FFF', borderRadius: 8, padding: 10, marginBottom: 10, borderWidth: 1, borderColor: '#DDD' },
  button: { padding: 10, borderRadius: 8, backgroundColor: '#EEE', marginBottom: 15 },
  buttonActive: { backgroundColor: '#007BFF' },
  buttonText: { textAlign: 'center', color: '#333' },
  saveButton: { backgroundColor: '#28a745', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 30 },
  saveButtonText: { color: '#FFF', fontSize: 18, fontWeight: '600' },
  sectionTitle: { fontSize: 20, fontWeight: '600', marginBottom: 15 },
  questionCard: { backgroundColor: '#FFF', padding: 15, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#DDD' },
  questionText: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  optionText: { marginLeft: 10, color: '#555' },
  actionButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  editButton: { backgroundColor: '#007BFF', padding: 10, borderRadius: 5 },
  deleteButton: { backgroundColor: '#dc3545', padding: 10, borderRadius: 5 },
  actionText: { color: '#FFF', fontWeight: '600' },
});
