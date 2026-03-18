import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Paperclip, Trash2, FileText, Image as ImageIcon, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { Database } from "@/integrations/supabase/types";

type ServiceCategory = Database["public"]["Enums"]["service_category"];
type Message = Database["public"]["Tables"]["messages"]["Row"] & {
  profiles?: { username: string; avatar_url: string | null } | null;
};

export function ChatArea({ service }: { service: ServiceCategory }) {
  const { user, isAdmin } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLoading(true);
    setMessages([]);

    const fetchMessages = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*, profiles!messages_user_id_profiles_fkey(username, avatar_url)")
        .eq("service", service)
        .order("created_at", { ascending: true });
      setMessages((data as unknown as Message[]) || []);
      setLoading(false);
    };

    fetchMessages();

    const channel = supabase
      .channel(`messages-${service}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages", filter: `service=eq.${service}` },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            const { data } = await supabase
              .from("profiles")
              .select("username, avatar_url")
              .eq("id", (payload.new as any).user_id)
              .single();
            const msg = { ...payload.new, profiles: data } as Message;
            setMessages((prev) => [...prev, msg]);
          } else if (payload.eventType === "DELETE") {
            setMessages((prev) => prev.filter((m) => m.id !== (payload.old as any).id));
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [service]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;
    const { error } = await supabase.from("messages").insert({
      service,
      user_id: user.id,
      content: newMessage.trim(),
    });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    setNewMessage("");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    const isImage = file.type.startsWith("image/");
    const isPdf = file.type === "application/pdf";
    if (!isImage && !isPdf) {
      toast({ title: "Unsupported file", description: "Only images and PDFs are allowed.", variant: "destructive" });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 10MB.", variant: "destructive" });
      return;
    }

    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("chat-files").upload(path, file);
    if (uploadError) {
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("chat-files").getPublicUrl(path);
    await supabase.from("messages").insert({
      service,
      user_id: user.id,
      content: file.name,
      file_url: urlData.publicUrl,
      file_type: isImage ? "image" : "pdf",
    });
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const deleteMessage = async (id: string) => {
    const { error } = await supabase.from("messages").delete().eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-3 max-w-3xl mx-auto">
          {messages.length === 0 && (
            <p className="text-center text-muted-foreground py-20">No messages yet. Start the conversation!</p>
          )}
          {messages.map((msg) => {
            const isOwn = msg.user_id === user?.id;
            return (
              <div key={msg.id} className={`flex ${isOwn ? "justify-end" : "justify-start"} animate-slide-up`}>
                <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${isOwn ? "bg-primary text-primary-foreground rounded-br-md" : "bg-muted rounded-bl-md"}`}>
                  {!isOwn && (
                    <p className="text-xs font-semibold mb-1 opacity-80">
                      {msg.profiles?.username || "Unknown"}
                    </p>
                  )}
                  {msg.file_url && msg.file_type === "image" && (
                    <a href={msg.file_url} target="_blank" rel="noopener noreferrer">
                      <img src={msg.file_url} alt={msg.content || "image"} className="rounded-lg max-h-48 mb-1 cursor-pointer hover:opacity-90 transition-opacity" />
                    </a>
                  )}
                  {msg.file_url && msg.file_type === "pdf" && (
                    <a href={msg.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 mb-1 underline text-sm">
                      <FileText className="h-4 w-4" /> {msg.content || "PDF File"}
                    </a>
                  )}
                  {!msg.file_url && msg.content && <p className="text-sm whitespace-pre-wrap">{msg.content}</p>}
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] opacity-60">
                      {format(new Date(msg.created_at), "MMM d, h:mm a")}
                    </span>
                    {(isOwn || isAdmin) && (
                      <button onClick={() => deleteMessage(msg.id)} className="opacity-0 group-hover:opacity-100 hover:text-destructive transition-opacity">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="border-t p-3 bg-background shrink-0">
        <form onSubmit={sendMessage} className="flex items-center gap-2 max-w-3xl mx-auto">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf"
            className="hidden"
            onChange={handleFileUpload}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Paperclip className="h-5 w-5" />}
          </Button>
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1"
          />
          <Button type="submit" size="icon" className="gradient-electric" disabled={!newMessage.trim()}>
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
