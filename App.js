import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';

// Replace with your Flask backend URL
const API_URL = 'http://localhost:5000';

export default function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [category, setCategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [disableOptions, setDisableOptions] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);

  // Fetch categories from backend on app start
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_URL}/categories`);
        const data = await res.json();
        setCategories(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchCategories();
  }, []);

  // Timer effect
  useEffect(() => {
    if (!gameStarted || showScore) return;
    if (timeLeft === 0) {
      nextQuestion();
      return;
    }
    const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, gameStarted, showScore]);

  // Fetch questions for selected category
  const fetchQuestions = async (selectedCategory) => {
    try {
      const res = await fetch(`${API_URL}/questions?category=${selectedCategory}`);
      const data = await res.json();
      setQuestions(data);
    } catch (error) {
      console.error(error);
    }
  };

  const startGame = async (selectedCategory) => {
    setCategory(selectedCategory);
    await fetchQuestions(selectedCategory);
    setCurrentQuestion(0);
    setScore(0);
    setShowScore(false);
    setSelectedOption(null);
    setDisableOptions(false);
    setTimeLeft(10);
    setGameStarted(true);
  };

  const handleAnswer = (option) => {
    setSelectedOption(option);
    setDisableOptions(true);

    if (option === questions[currentQuestion].answer) {
      setScore(score + 1);
    }

    setTimeout(() => {
      nextQuestion();
    }, 1500);
  };

  const nextQuestion = () => {
    setSelectedOption(null);
    setDisableOptions(false);
    setTimeLeft(10);

    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowScore(true);
    }
  };

  const resetGame = () => {
    setGameStarted(false);
    setCategory(null);
    setQuestions([]);
  };

  return (
    <View style={styles.container}>
      {!gameStarted ? (
        <View style={styles.startContainer}>
          <Text style={styles.title}>Select a Category</Text>
          <ScrollView>
            {categories.map((cat) => (
              <TouchableOpacity key={cat} style={styles.startButton} onPress={() => startGame(cat)}>
                <Text style={styles.buttonText}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      ) : showScore ? (
        <View style={styles.startContainer}>
          <Text style={styles.score}>Your Score: {score} / {questions.length}</Text>
          <TouchableOpacity style={styles.startButton} onPress={resetGame}>
            <Text style={styles.buttonText}>Play Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.quizContainer}>
          <Text style={styles.category}>Category: {category}</Text>
          <Text style={styles.timer}>Time Left: {timeLeft}s</Text>
          <Text style={styles.question}>{questions[currentQuestion].question}</Text>
          {questions[currentQuestion].options.map((option) => {
            let backgroundColor = '#4CAF50';
            if (selectedOption) {
              if (option === questions[currentQuestion].answer) {
                backgroundColor = 'green';
              } else if (option === selectedOption) {
                backgroundColor = 'red';
              } else {
                backgroundColor = '#999';
              }
            }
            return (
              <TouchableOpacity
                key={option}
                style={[styles.button, { backgroundColor }]}
                onPress={() => !disableOptions && handleAnswer(option)}
                disabled={disableOptions}
              >
                <Text style={styles.buttonText}>{option}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1E1E2F', alignItems: 'center', justifyContent: 'center', padding: 20 },
  startContainer: { alignItems: 'center' },
  title: { fontSize: 28, color: '#FFD700', marginBottom: 20, fontWeight: 'bold' },
  startButton: { backgroundColor: '#4CAF50', padding: 15, borderRadius: 10, marginVertical: 5, width: 200, alignItems: 'center' },
  quizContainer: { width: '100%' },
  question: { fontSize: 24, marginBottom: 20, color: '#fff', fontWeight: 'bold', textAlign: 'center' },
  category: { fontSize: 20, color: '#FFD700', marginBottom: 10, textAlign: 'center', fontWeight: 'bold' },
  button: { padding: 15, marginVertical: 8, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: 'white', fontSize: 18, fontWeight: '600' },
  score: { fontSize: 32, fontWeight: 'bold', color: '#FFD700', marginBottom: 20 },
  timer: { fontSize: 20, marginBottom: 15, color: '#FF6347', textAlign: 'center', fontWeight: 'bold' },
});
