import os
from typing import Annotated
from typing_extensions import TypedDict

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.messages import BaseMessage, HumanMessage
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages

load_dotenv()

class State(TypedDict):
    messages: Annotated[list[BaseMessage], add_messages]

llm = ChatOpenAI(
    model="gpt-5-mini",
    temperature=0.7
)

def chatbot(state: State):
    response = llm.invoke(state["messages"])
    return {
        "messages": [response]
    }

graph_builder = StateGraph(State)

graph_builder.add_node("chatbot", chatbot)

graph_builder.add_edge(START, "chatbot")
graph_builder.add_edge("chatbot", END)

graph = graph_builder.compile()

def chat(message: str):
    result = graph.invoke({
        "messages": [
            HumanMessage(content=message)
        ]
    })

    return result["messages"][-1].content

if __name__ == "__main__":
    print("LangGraph LLM Chatbot")
    print("Type 'exit' to quit")

    while True:
        user_input = input("\nYou: ")

        if user_input.lower() in ["exit", "quit"]:
            break

        response = chat(user_input)

        print(f"\nAI: {response}")