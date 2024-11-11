import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import {
  Clock,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock4,
  UserCircle2,
  Inbox,
  MessageSquare,
  PlusCircle,
} from "lucide-react";

const ChatDashboard = () => {
  const [chat, setChat] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("all");
};
