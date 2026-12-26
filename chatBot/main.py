from assistant import answer

print("Chat sobre Diabetes (digite 'exit' para sair)\n")

while True:
    question = input("Você: ")
    if question.lower() == "exit":
        break

    print("\nAssistente:", answer(question), "\n")
