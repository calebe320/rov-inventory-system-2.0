import React, { createContext, useContext, useState, useEffect } from 'react';
import { inventoryService } from '../services/inventoryService';

const InventoryContext = createContext();

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory debe ser usado dentro de un InventoryProvider');
  }
  return context;
};

export const InventoryProvider = ({ children }) => {
  const [spareParts, setSpareParts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [criticalItems, setCriticalItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Función para cargar categorías
  const loadCategories = async () => {
    try {
      const response = await inventoryService.getCategories();
      const categoriesData = response.data.data || response.data;
      setCategories(categoriesData);
      return categoriesData;
    } catch (err) {
      console.error('Error loading categories:', err);
      setError('Error al cargar categorías');
      const defaultCategories = [
        { name: 'Electronic Cards', isElectronic: true },
        { name: 'Sensores', isElectronic: false },
        { name: 'Propulsión', isElectronic: false },
        { name: 'Sellos', isElectronic: false }
      ];
      setCategories(defaultCategories);
      return defaultCategories;
    }
  };

  // Función para cargar repuestos
  const loadSpareParts = async (filters = {}) => {
    try {
      const response = await inventoryService.getSpareParts(filters);
      const partsData = response.data.data || response.data;
      setSpareParts(partsData);
      return partsData;
    } catch (err) {
      console.error('Error loading spare parts:', err);
      setError('Error al cargar repuestos');
      setSpareParts([]);
      return [];
    }
  };

  // Función para cargar items críticos
  const loadCriticalItems = async () => {
    try {
      const response = await inventoryService.getCriticalItems();
      const criticalData = response.data.data || response.data;
      setCriticalItems(criticalData);
      return criticalData;
    } catch (err) {
      console.error('Error loading critical items:', err);
      const critical = spareParts.filter(part => part.currentStock <= part.minStock);
      setCriticalItems(critical);
      return critical;
    }
  };

  // Cargar datos iniciales
  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError(null);
      await loadCategories();
      await loadSpareParts();
      await loadCriticalItems();
    } catch (err) {
      console.error('Error loading initial data:', err);
      setError('Error al cargar los datos del servidor');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const addSparePart = async (partData) => {
    try {
      const response = await inventoryService.createSparePart(partData);
      const newPart = response.data.data || response.data;
      setSpareParts(prev => [...prev, newPart]);
      await loadCriticalItems();
      return newPart;
    } catch (err) {
      throw err;
    }
  };

  const updateSparePart = async (id, partData) => {
    try {
      const response = await inventoryService.updateSparePart(id, partData);
      const updatedPart = response.data.data || response.data;
      setSpareParts(prev => prev.map(part => 
        part._id === id ? updatedPart : part
      ));
      await loadCriticalItems();
      return updatedPart;
    } catch (err) {
      throw err;
    }
  };

  const deleteSparePart = async (id) => {
    try {
      await inventoryService.deleteSparePart(id);
      setSpareParts(prev => prev.filter(part => part._id !== id));
      await loadCriticalItems();
    } catch (err) {
      throw err;
    }
  };

  const addCategory = async (categoryData) => {
    try {
      const response = await inventoryService.createCategory(categoryData);
      const newCategory = response.data.data || response.data;
      setCategories(prev => [...prev, newCategory]);
      return newCategory;
    } catch (err) {
      throw err;
    }
  };

  const deleteCategory = async (id) => {
    try {
      const response = await inventoryService.deleteCategory(id);
      setCategories(prev => prev.filter(cat => cat._id !== id));
      return response.data;
    } catch (err) {
      console.error('Error deleting category:', err);
      throw err;
    }
  };

  const updateCategory = async (id, categoryData) => {
    try {
      const response = await inventoryService.updateCategory(id, categoryData);
      const updatedCategory = response.data.data || response.data;
      setCategories(prev => prev.map(cat => 
        cat._id === id ? updatedCategory : cat
      ));
      return updatedCategory;
    } catch (err) {
      throw err;
    }
  };

  const refreshData = () => {
    loadInitialData();
  };

  // Asegurarse de que todas las funciones estén incluidas en el value
  const value = {
    // Datos
    spareParts,
    categories,
    criticalItems,
    loading,
    error,
    
    // Funciones de carga
    loadSpareParts,
    loadCategories,
    loadCriticalItems,
    
    // Funciones de modificación
    addSparePart,
    updateSparePart,
    deleteSparePart,
    addCategory,
    deleteCategory,
    updateCategory,
    
    // Utilidades
    refreshData
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};