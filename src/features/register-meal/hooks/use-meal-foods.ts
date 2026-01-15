import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import type { Food, AddedFood } from "../@types";
import { getStepByUnit, calculateMacro, fmt, formatDisplay } from "../utils";
import { saveMeal, searchFoods } from "@shared/services/register-meal/register-meal.service";

const CACHE_KEY_FOODS = "@tiabete:available_foods";

export function useMealFoods() {
  const navigate = useNavigate();
  
  const [dbFoods, setDbFoods] = useState<Food[]>(() => {
    const cached = localStorage.getItem(CACHE_KEY_FOODS);
    return cached ? JSON.parse(cached) : [];
  });

  const [isPageLoading, setIsPageLoading] = useState(() => {
    const hasCache = localStorage.getItem(CACHE_KEY_FOODS);
    return !hasCache; 
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [addedFoods, setAddedFoods] = useState<AddedFood[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadInitialData() {
      try {
        if (dbFoods.length === 0) setIsPageLoading(true);

        const results = await searchFoods("");
        
        setDbFoods(results);
        localStorage.setItem(CACHE_KEY_FOODS, JSON.stringify(results));
      } catch (error) {
        console.error("Erro ao carregar alimentos iniciais:", error);
      } finally {
        setIsPageLoading(false);
      }
    }

    loadInitialData();
  }, [dbFoods.length]); 

  useEffect(() => {
    if (searchQuery.trim() === "") {
        const cached = localStorage.getItem(CACHE_KEY_FOODS);
        if (cached) {
            setDbFoods(JSON.parse(cached));
        }
        return;
    }

    const timeoutId = setTimeout(async () => {
      setLoadingSearch(true);
      try {
        const results = await searchFoods(searchQuery);
        setDbFoods(results);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingSearch(false);
      }
    }, 400);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  const filteredFoods = useMemo(() => {
    return dbFoods.filter(
      (food) => !addedFoods.some((added) => added.id === food.id)
    );
  }, [dbFoods, addedFoods]);

  const noResults = !loadingSearch && searchQuery.length > 0 && filteredFoods.length === 0;

  const addFood = (food: Food) => {
    const step = getStepByUnit(food.unit);
    const quantity = step; 

    const newFood: AddedFood = {
      ...food,
      quantity,
      displayQuantity: formatDisplay(quantity, food.unit),
      totalCalories: fmt(calculateMacro(food.caloriesPerUnit, quantity, food.unit)),
      totalCarbs: fmt(calculateMacro(food.carbsPerUnit, quantity, food.unit)),
      totalProtein: fmt(calculateMacro(food.proteinPerUnit, quantity, food.unit)),
      totalFat: fmt(calculateMacro(food.fatPerUnit, quantity, food.unit)),
      totalFiber: fmt(calculateMacro(food.fiberPerUnit, quantity, food.unit)),
    };

    setAddedFoods((prev) => [...prev, newFood]);
    setSearchQuery(""); 
  };

  const updateQuantity = (id: string, delta: number) => {
    setAddedFoods((prev) =>
      prev.flatMap((food) => {
        if (food.id !== id) return food;

        const step = getStepByUnit(food.unit);
        const newQuantity = food.quantity + delta * step;

        if (newQuantity < step) return []; 

        return {
            ...food,
            quantity: newQuantity,
            displayQuantity: formatDisplay(newQuantity, food.unit),
            totalCalories: fmt(calculateMacro(food.caloriesPerUnit, newQuantity, food.unit)),
            totalCarbs: fmt(calculateMacro(food.carbsPerUnit, newQuantity, food.unit)),
            totalProtein: fmt(calculateMacro(food.proteinPerUnit, newQuantity, food.unit)),
            totalFat: fmt(calculateMacro(food.fatPerUnit, newQuantity, food.unit)),
            totalFiber: fmt(calculateMacro(food.fiberPerUnit, newQuantity, food.unit)),
        };
      })
    );
  };

  const registerMeal = async () => {
    if (addedFoods.length === 0) return;
    
    try {
        setSaving(true);
        await saveMeal({ items: addedFoods });
        navigate("/records"); 
    } catch (error) {
        console.error(error);
    } finally {
        setSaving(false);
    }
  };

  const totalCalories = useMemo(() => addedFoods.reduce((acc, f) => acc + f.totalCalories, 0), [addedFoods]);

  return {
    isPageLoading,
    searchQuery,
    setSearchQuery,
    addedFoods,
    filteredFoods,
    noResults,
    loadingSearch,
    totalCalories,
    addFood,
    updateQuantity,
    registerMeal, 
    saving
  };
}