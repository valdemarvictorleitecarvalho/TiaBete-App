from chat import ask

print("Chat sobre Diabetes (digite 'exit' para sair)\n")

while True:
    question = input("Você: ")
    if question.lower() == "exit":
        break

    answer = ask(question)
    print("\nAssistente:", answer, "\n")
