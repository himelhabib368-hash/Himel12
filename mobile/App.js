import React, { useState } from "react";
import {
  SafeAreaView, View, Text, TextInput, TouchableOpacity,
  FlatList, KeyboardAvoidingView, Platform, ActivityIndicator, StyleSheet
} from "react-native";
import { StatusBar } from "expo-status-bar";

// Android emulator: http://10.0.2.2:8787
// Physical phone: use your computer's LAN IP, e.g. http://192.168.1.10:8787
const API_URL = "http://10.0.2.2:8787";

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    const prompt = input.trim();
    if (!prompt || busy) return;
    const next = [...messages, { role: "user", content: prompt, id: String(Date.now()) }];
    setMessages(next);
    setInput("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.map(({ role, content }) => ({ role, content })) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");
      setMessages([...next, { role: "assistant", content: data.answer, id: String(Date.now() + 1) }]);
    } catch (e) {
      setError(`${e.message}. Check the backend and API_URL.`);
    } finally {
      setBusy(false);
    }
  }

  function newChat() { setMessages([]); setError(""); }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>HIMEL <Text style={styles.brandAccent}>AI</Text></Text>
          <Text style={styles.subtitle}>Your intelligent assistant</Text>
        </View>
        <TouchableOpacity onPress={newChat} style={styles.newButton}>
          <Text style={styles.newButtonText}>＋ New chat</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={8}
      >
        {messages.length === 0 ? (
          <View style={styles.welcome}>
            <View style={styles.logo}><Text style={styles.logoText}>H</Text></View>
            <Text style={styles.heading}>কীভাবে সাহায্য করতে পারি?</Text>
            <Text style={styles.welcomeText}>Ask anything. Write, learn, code, and create with HIMEL AI.</Text>
            <View style={styles.suggestions}>
              {["একটি অ্যাপ বানানোর পরিকল্পনা দাও", "Python শেখাও", "আমার জন্য একটি লোগোর আইডিয়া দাও"].map((s) => (
                <TouchableOpacity key={s} style={styles.suggestion} onPress={() => setInput(s)}>
                  <Text style={styles.suggestionText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <FlatList
            data={messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.chatList}
            renderItem={({ item }) => (
              <View style={[styles.bubble, item.role === "user" ? styles.userBubble : styles.aiBubble]}>
                <Text style={styles.role}>{item.role === "user" ? "YOU" : "HIMEL AI"}</Text>
                <Text selectable style={styles.message}>{item.content}</Text>
              </View>
            )}
          />
        )}

        {busy && <View style={styles.loading}><ActivityIndicator color="#A78BFA" /><Text style={styles.loadingText}>HIMEL AI is thinking…</Text></View>}
        {!!error && <Text style={styles.error}>{error}</Text>}

        <View style={styles.composer}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Message HIMEL AI..."
            placeholderTextColor="#85899A"
            multiline
            style={styles.input}
            editable={!busy}
          />
          <TouchableOpacity onPress={send} disabled={busy || !input.trim()} style={[styles.send, (busy || !input.trim()) && styles.sendDisabled]}>
            <Text style={styles.sendText}>↑</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.disclaimer}>HIMEL AI can make mistakes. Verify important information.</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:"#090B12"},
  flex:{flex:1},
  header:{paddingHorizontal:20,paddingVertical:16,borderBottomWidth:1,borderBottomColor:"#202333",flexDirection:"row",alignItems:"center",justifyContent:"space-between"},
  brand:{fontSize:23,fontWeight:"900",letterSpacing:1.2,color:"#F7F7FB"},
  brandAccent:{color:"#A78BFA"},
  subtitle:{fontSize:11,color:"#85899A",marginTop:2},
  newButton:{backgroundColor:"#1B1D2B",borderWidth:1,borderColor:"#34364A",paddingHorizontal:12,paddingVertical:9,borderRadius:12},
  newButtonText:{color:"#E8E7F2",fontWeight:"600",fontSize:12},
  welcome:{flex:1,alignItems:"center",justifyContent:"center",padding:24},
  logo:{width:66,height:66,borderRadius:22,backgroundColor:"#282044",borderWidth:1,borderColor:"#7658B8",alignItems:"center",justifyContent:"center",marginBottom:22},
  logoText:{fontSize:36,fontWeight:"900",color:"#C4B5FD"},
  heading:{fontSize:24,fontWeight:"800",color:"#F6F4FC",textAlign:"center"},
  welcomeText:{fontSize:13,color:"#9A9CAF",textAlign:"center",lineHeight:20,marginTop:10,maxWidth:280},
  suggestions:{width:"100%",marginTop:28,gap:10},
  suggestion:{padding:14,borderRadius:14,borderWidth:1,borderColor:"#292C3D",backgroundColor:"#121521"},
  suggestionText:{color:"#D7D5E4",fontSize:13},
  chatList:{padding:16,gap:14},
  bubble:{padding:14,borderRadius:17,maxWidth:"92%"},
  userBubble:{alignSelf:"flex-end",backgroundColor:"#30264A",borderBottomRightRadius:5},
  aiBubble:{alignSelf:"flex-start",backgroundColor:"#151925",borderWidth:1,borderColor:"#292D3D",borderBottomLeftRadius:5},
  role:{fontSize:9,fontWeight:"800",letterSpacing:1,color:"#B7A2F5",marginBottom:7},
  message:{fontSize:15,lineHeight:23,color:"#F0EFF7"},
  loading:{flexDirection:"row",alignItems:"center",gap:10,paddingHorizontal:20,paddingBottom:10},
  loadingText:{color:"#A9A6B8",fontSize:12},
  error:{color:"#FDA4AF",paddingHorizontal:18,paddingBottom:8,fontSize:12},
  composer:{marginHorizontal:12,marginTop:8,padding:8,backgroundColor:"#151925",borderRadius:18,borderWidth:1,borderColor:"#34364A",flexDirection:"row",alignItems:"flex-end"},
  input:{flex:1,color:"#F5F3FA",fontSize:15,maxHeight:120,minHeight:42,paddingHorizontal:10,paddingTop:10,paddingBottom:8},
  send:{width:40,height:40,borderRadius:13,backgroundColor:"#8B5CF6",alignItems:"center",justifyContent:"center"},
  sendDisabled:{opacity:0.4},
  sendText:{color:"#FFFFFF",fontSize:24,fontWeight:"700",marginTop:-3},
  disclaimer:{fontSize:10,color:"#666B7D",textAlign:"center",paddingVertical:9}
});
