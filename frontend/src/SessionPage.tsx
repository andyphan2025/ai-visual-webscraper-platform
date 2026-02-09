import { BrowserView } from './components/BrowserView'
import { ChatInterface } from './components/ChatInterface'
import { ResizableLayout } from './components/ResizableLayout'

export default function SessionPage() {
    return (
        <ResizableLayout
            main={<BrowserView />}
            sidebar={<ChatInterface />}
        />
    )
}
