import { ChatWidget } from "@/components/chat/chat-widget";

const Index = () => {
  return (
    <div className="min-h-screen bg-gradient-surface">
      {/* Hero Section */}
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center max-w-2xl mx-auto px-6">
          <h1 className="mb-6 text-5xl font-bold text-chat-text">
            Welcome to 
            <span className="bg-gradient-primary bg-clip-text text-transparent"> EduChat</span>
          </h1>
          <p className="text-xl text-chat-text-light mb-8 leading-relaxed">
            Your intelligent educational assistant is here to help. Get instant answers to your academic questions, study guidance, and learning support.
          </p>
          <div className="text-sm text-chat-text-light">
            💬 Click the chat button in the bottom right to get started!
          </div>
        </div>
      </div>

      {/* Chat Widget */}
      <ChatWidget />
    </div>
  );
};

export default Index;
