import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  RefreshControl,
  Animated,
  useColorScheme,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AddEditTaskScreen from './AddEditTaskScreen';
import TaskDetailScreen from './TaskDetailScreen';

const Stack = createNativeStackNavigator();

export type Task = {
  id: string;
  title: string;
  notes?: string;
  dueDate?: string;
  priority: 'Low' | 'Medium' | 'High';
  completed: boolean;
};

const STORAGE_KEY = 'TASKS_STORAGE';

function TaskListScreen({ navigation }: any) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [searchText, setSearchText] = useState('');
  const [filter, setFilter] = useState<'All' | 'Active' | 'Completed'>('All');
  const [refreshing, setRefreshing] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const isDark = useColorScheme() == 'dark';

  // 🔥 Load tasks on startup
  useEffect(() => {
    loadTasks();

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadTasks = async () => {
    try {
      const storedTasks = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      }
    } catch (error) {
      console.log('Error loading tasks', error);
    }
  };

  // 🔥 Save tasks whenever they change
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const saveTasks = async (tasksToSave: Task[]) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tasksToSave)
      );
    } catch (error) {
      console.log('Error saving tasks', error);
    }
  };

  // Filter + Search
  const filteredTasks = useMemo(() => {
    let filtered = tasks;

    if (filter === 'Active') {
      filtered = filtered.filter((task) => !task.completed);
    } else if (filter === 'Completed') {
      filtered = filtered.filter((task) => task.completed);
    }

    if (searchText.trim()) {
      filtered = filtered.filter((task) =>
        task.title.toLowerCase().includes(searchText.toLowerCase())
      );
    }

    return filtered;
  }, [tasks, filter, searchText]);

  // Pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await loadTasks();
    setRefreshing(false);
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

 return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? '#121212' : '#fff',
          opacity: fadeAnim,
        },
      ]}
    >
      <TextInput
        style={[
          styles.searchInput,
          {
            backgroundColor: isDark ? '#1e1e1e' : '#fff',
            color: isDark ? '#fff' : '#000',
            borderColor: isDark ? '#333' : '#ccc',
          },
        ]}
        placeholder="Search tasks..."
        placeholderTextColor={isDark ? '#aaa' : '#666'}
        value={searchText}
        onChangeText={setSearchText}
      />

      <View style={styles.filterContainer}>
        {['All', 'Active', 'Completed'].map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.filterButton,
              filter === item && styles.selectedFilter,
            ]}
            onPress={() =>
              setFilter(item as 'All' | 'Active' | 'Completed')
            }
          >
            <Text
              style={{
                color:
                  filter === item
                    ? '#fff'
                    : isDark
                    ? '#fff'
                    : '#000',
                fontWeight: '600',
              }}
            >
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
          />
        }
        ListEmptyComponent={
          <Text
            style={{
              textAlign: 'center',
              marginTop: 20,
              color: isDark ? '#fff' : '#000',
            }}
          >
            No Tasks Found
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.taskItem,
              {
                backgroundColor: item.completed
                  ? '#2e7d32'
                  : isDark
                  ? '#1e1e1e'
                  : '#f2f2f2',
              },
            ]}
            onPress={() =>
              navigation.navigate('TaskDetail', {
                task: item,
                tasks,
                setTasks,
              })
            }
          >
            <Text
              style={[
                styles.taskTitle,
                {
                  color: isDark ? '#fff' : '#000',
                },
                item.completed && {
                  textDecorationLine: 'line-through',
                },
              ]}
            >
              {item.title}
            </Text>
            <Text style={{ color: isDark ? '#aaa' : '#555' }}>
              {item.priority}
            </Text>
          </TouchableOpacity>
        )}
      />

      <Animated.View
        style={{ transform: [{ scale: scaleAnim }] }}
      >
        <TouchableOpacity
          style={styles.addButton}
          onPress={() =>
            navigation.navigate('AddEditTask', {
              tasks,
              setTasks,
            })
          }
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          <Text style={styles.addButtonText}>
            + Add Task
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="TaskList"
          component={TaskListScreen}
          options={{ title: 'Task Manager' }}
        />
        <Stack.Screen
          name="AddEditTask"
          component={AddEditTaskScreen}
        />
        <Stack.Screen
          name="TaskDetail"
          component={TaskDetailScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  searchInput: {
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  filterButton: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  selectedFilter: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  taskItem: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});