import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

const TaskDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const { task, tasks, setTasks } = route.params as any;

  // ✅ Delete Task
  const deleteTask = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedTasks = tasks.filter(
              (item: any) => item.id !== task.id
            );
            setTasks(updatedTasks);
            navigation.goBack();
          },
        },
      ]
    );
  };

  // ✅ Toggle Complete
  const toggleComplete = () => {
    const updatedTasks = tasks.map((item: any) =>
      item.id === task.id
        ? { ...item, completed: !item.completed }
        : item
    );

    setTasks(updatedTasks);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{task.title}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Notes:</Text>
        <Text style={styles.value}>
          {task.notes ? task.notes : 'No notes added'}
        </Text>

        <Text style={styles.label}>Due Date:</Text>
        <Text style={styles.value}>
          {task.dueDate ? task.dueDate : 'No due date'}
        </Text>

        <Text style={styles.label}>Priority:</Text>
        <Text style={styles.value}>{task.priority}</Text>

        <Text style={styles.label}>Status:</Text>
        <Text
          style={[
            styles.value,
            { color: task.completed ? 'green' : 'orange' },
          ]}
        >
          {task.completed ? 'Completed' : 'Pending'}
        </Text>
      </View>

      {/* Mark Complete Button */}
      <TouchableOpacity
        style={[
          styles.completeButton,
          { backgroundColor: task.completed ? '#FFA000' : '#4CAF50' },
        ]}
        onPress={toggleComplete}
      >
        <Text style={styles.buttonText}>
          {task.completed ? 'Mark as Pending' : 'Mark as Complete'}
        </Text>
      </TouchableOpacity>

      {/* Delete Button */}
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={deleteTask}
      >
        <Text style={styles.buttonText}>Delete Task</Text>
      </TouchableOpacity>
    </View>
  );
};

export default TaskDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#f2f2f2',
    padding: 15,
    borderRadius: 10,
    marginBottom: 30,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 10,
  },
  value: {
    fontSize: 16,
    marginTop: 5,
  },
  completeButton: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
  },
  deleteButton: {
    backgroundColor: '#E53935',
    padding: 15,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});