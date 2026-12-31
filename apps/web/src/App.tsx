import { useState } from "react";
import { Box, Button, Page, Text } from "@/design-system";
import { getHello } from "@/lib/api";

type RequestState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; message: string }
  | { status: "error" };

const buttonLabels = {
  idle: "Say hello",
  loading: "Sending…",
  success: "Say hello again",
  error: "Try again",
};

export default function App() {
  const [request, setRequest] = useState<RequestState>({ status: "idle" });

  async function handleHello() {
    setRequest({ status: "loading" });
    try {
      const { message } = await getHello();
      setRequest({ status: "success", message });
    } catch {
      setRequest({ status: "error" });
    }
  }

  return (
    <Page>
      <Text variant="heading">Bank App</Text>
      <Box>
        <Text variant="body" role="status">
          {request.status === "idle" && "Send a greeting to the bank API."}
          {request.status === "loading" && "Waiting for the bank API…"}
          {request.status === "success" && request.message}
          {request.status === "error" && "Couldn’t get a reply from the bank API."}
        </Text>
        <Button onClick={handleHello} disabled={request.status === "loading"}>
          {buttonLabels[request.status]}
        </Button>
      </Box>
    </Page>
  );
}
