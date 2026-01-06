# TiaBete App – Inclusive Health for People with Diabetes

## 📋 About the Project

**TiaBete App** is a mobile solution designed to support the daily management of diabetes, integrating glucose monitoring, intelligent insulin and carbohydrate calculations, personalized recommendations, and real-time assistance. The platform centralizes essential tools that simplify decision-making, reduce risks, and increase user autonomy and safety, especially for people facing healthcare accessibility challenges.

## 🎯 Main Objectives

- Provide a unified digital environment for diabetes self-management  
- Reduce calculation errors and risky decision-making in daily routines  
- Support users with accessible, human-centered, and intelligent technology  
- Improve quality of life and adherence to treatment  
- Democratize access to advanced self-care tools

## 🚀 Features

- **Continuous Glucose Monitoring Integration**  
  Reads data from sensors like Libre, generates automatic alerts for hypo or hyperglycemia, and allows notifying family/support networks.

- **Smart Carbohydrate Counting & Insulin Estimation**  
  Calculates based on grams or household portions and suggests insulin doses using personalized sensitivity and ratio parameters.

- **Personalized Meal Suggestions**  
  Recommends meals adapted to real-time glucose levels and user context.

- **Automatic Data Logging**  
  Maintains a complete history of glucose levels and insulin doses, generating organized reports for medical follow-ups.

- **AI-Powered Chatbot**  
  Answers questions in real time about insulin, carbohydrates, monitoring, and immediate care in risk situations.

- **Community Space**  
  Builds a supportive network for experience sharing, emotional well-being, and healthy routine engagement.

- **Pharmacy Partnerships**  
  Offers discounts, benefits, and guidance on essential medications and supplies.

## 🛠 Technologies

- **Framework:** React + Typescript  
- **Mobile Runtime:** Capacitor  
- **Routing:** React Router DOM  
- **Build Tool:** Vite  
- **Style:** CSS + Google Fonts (Montserrat)

## 💡 Project Context and Innovation

TiaBete goes beyond currently available apps such as LibreLink by combining capabilities that rarely coexist in a single platform.  
The application includes:
- Advanced insulin calculation based on glucose trends, sensitivity, insulin/carbohydrate ratio, and user behavior patterns  
- Intelligent food suggestions based on what the user has available  
- Automated historical logging, analytics, and pattern identification  
- A fast mode for quick estimation  
- An AI chatbot acting as a digital diabetes educator  

This creates a **truly intelligent, integrated, and accessible system** that raises the standard of digital diabetes care.

## 🔧 Environment Setup

### Prerequisites

- Node.js (LTS version)
- npm
- Git
- Android Studio / Xcode (Optional to build mobile)

### Installation

1. Clone the repository

```bash
git clone https://github.com/valdemarvictorleitecarvalho/TiaBete-App.git
cd TiaBete-App
```

2. Install dependencies

```bash
npm install
```

3. Start the development server

```bash
npm run dev
```

## 🌐 Project Structure

```
TiaBete-App/
├── src/
│   ├── assets/           # Static application resources (images, icons, fonts, etc.)
│   ├── features/         # Main application features or modules, grouping components, logic, and styles specific to each feature
│   ├── routes/           # Application pages and routing definitions
│   ├── scripts/          # Auxiliary scripts and external integrations (e.g., APIs, automations)
│   ├── shared/           # Reusable and generic resources shared across features
│   │   ├── @types/          # Shared TypeScript type declarations
│   │   ├── @constants/      # Shared constant declarations
│   │   ├── api/             # API configuration and requests (HTTP clients, endpoints)
│   │   ├── components/      # Reusable, generic React components independent of specific features
│   │   ├── hooks/           # Reusable custom hooks shared across features
│   │   ├── middlewares/     # Middlewares for state management, requests, or other cross-cutting concerns
│   │   ├── providers/       # Context providers (e.g., AuthProvider, ThemeProvider)
│   │   ├── queries/         # Data fetching logic and utilities (e.g., React Query hooks)
│   │   ├── routes/          # Shared routing components or utilities
│   │   └── utils/           # Generic utility functions
└── .env                  # Environment variables and external configurations

```

---

Developed with the goal of making diabetes care safer, smarter, and more human-centered.
