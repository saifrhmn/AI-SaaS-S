import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowLeft, BarChart3, Bot, Check, ChevronDown, CircleHelp, CreditCard, Headphones,
  Inbox, LayoutDashboard, Library, Mail, Menu, MessageSquareText, Moon,
  Package, Plus, Search, Send, Settings, ShoppingBag, Sparkles, Truck,
  UserRound, Users, X, Zap,
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import './App.css'

type Screen = 'Overview' | 'Conversations' | 'Products' | 'Orders' | 'Knowledge Base' | 'Analytics' | 'Team' | 'Settings' | 'Help center'
type Conversation = {
  id: string
  customerName: string
  channel: string
  status: 'active' | 'resolved' | 'escalated'
  preview: string
  createdAt: string
  order?: string
}
type Product = { id: string; name: string; sku: string; price: number; stock: number; category: string }
type Order = {
  id: string
  customer: string
  item: string
  total: number
  status: 'New' | 'Processing' | 'Shipped' | 'Delivered'
  paymentMethod?: 'SSLCOMMERZ demo' | 'Cash on delivery'
  paymentStatus?: 'Unpaid' | 'Paid' | 'Pay on delivery'
  paymentUrl?: string
  phone?: string
  address?: string
  district?: string
  deliveryFee?: number
}
type CartItem = { productId: string; quantity: number }
type KnowledgeBase = { id: string; name: string; documents: number; status: string }
type DashboardData = {
  metrics: { totalConversations: number; aiResolutionRate: number; activeCustomers: number; averageResponseTime: string }
  chart: Array<{ day: string; conversations: number }>
  conversations: Conversation[]
  knowledgeBases: KnowledgeBase[]
}
type Dialog = 'ai' | 'product' | 'source' | 'invite' | 'automation' | 'conversation' | 'checkout' | 'orderConfirmation' | 'payment' | 'model' | null

const fallbackData: DashboardData = {
  metrics: { totalConversations: 2847, aiResolutionRate: 72.4, activeCustomers: 1248, averageResponseTime: '1.8s' },
  chart: [
    { day: 'Mon', conversations: 260 }, { day: 'Tue', conversations: 340 },
    { day: 'Wed', conversations: 310 }, { day: 'Thu', conversations: 410 },
    { day: 'Fri', conversations: 380 }, { day: 'Sat', conversations: 470 },
    { day: 'Sun', conversations: 520 },
  ],
  conversations: [
    { id: 'CS-1084', customerName: 'Farhan Ahmed', channel: 'WhatsApp', status: 'active', preview: 'Is the Classic Panjabi available in size L?', createdAt: '2 min ago', order: 'ORD-10482' },
    { id: 'CS-1083', customerName: 'Nusrat Jahan', channel: 'Messenger', status: 'resolved', preview: 'When will my order arrive in Chattogram?', createdAt: '8 min ago', order: 'ORD-10479' },
    { id: 'CS-1082', customerName: 'Arif Rahman', channel: 'Website', status: 'escalated', preview: 'My parcel arrived with a damaged item.', createdAt: '12 min ago', order: 'ORD-10461' },
  ],
  knowledgeBases: [
    { id: '1', name: 'Product Catalog', documents: 48, status: 'Synced' },
    { id: '2', name: 'Shipping & Returns Policy', documents: 12, status: 'Synced' },
  ],
}

const productNameParts: [string[], string[]] = [
  ['Classic', 'Everyday', 'Premium', 'Handwoven', 'Soft Cotton', 'Festive', 'Modern', 'Essential', 'Heritage', 'Comfort'],
  ['Panjabi', 'Kurti', 'Jamdani Saree', 'Cotton Shirt', 'Jute Tote', 'Leather Wallet', 'Nakshi Cushion', 'Linen Scarf', 'Ceramic Mug', 'Canvas Backpack'],
]
const itemCategories = ['Clothing', 'Clothing', 'Clothing', 'Clothing', 'Accessories', 'Accessories', 'Home & Living', 'Accessories', 'Home & Living', 'Accessories']
const initialProducts: Product[] = Array.from({ length: 1000 }, (_, index) => {
  const modifier = productNameParts[0][Math.floor(index / productNameParts[1].length) % productNameParts[0].length]
  const product = productNameParts[1][index % productNameParts[1].length]
  const basePrice = [2490, 1690, 890, 3250, 1290, 1450, 990, 750, 590, 2190][index % 10]
  return {
    id: `PR-${String(index + 1).padStart(4, '0')}`,
    name: index < 3 ? ['Classic Panjabi', 'Handcrafted Jute Tote', 'Cotton Kurti'][index] : `${modifier} ${product}`,
    sku: ['PAN-CL-01', 'BAG-JT-04', 'KRT-CT-09'][index] ?? `BD-${String(index + 1).padStart(5, '0')}`,
    price: basePrice + (Math.floor(index / 10) % 8) * 100,
    stock: index === 2 ? 7 : 8 + ((index * 17) % 73),
    category: index < 3 ? (index === 1 ? 'Accessories' : 'Clothing') : itemCategories[index % itemCategories.length],
  }
})
const initialOrders: Order[] = [
  { id: 'ORD-10482', customer: 'Farhan Ahmed', item: 'Classic Panjabi × 1', total: 2490, status: 'Processing' },
  { id: 'ORD-10479', customer: 'Nusrat Jahan', item: 'Handcrafted Jute Tote × 2', total: 1780, status: 'Shipped' },
  { id: 'ORD-10461', customer: 'Arif Rahman', item: 'Cotton Kurti × 1', total: 1690, status: 'Delivered' },
  { id: 'ORD-10458', customer: 'Maliha Islam', item: 'Classic Panjabi × 1', total: 2490, status: 'New' },
]
const navItems = [
  { label: 'Overview' as const, icon: LayoutDashboard },
  { label: 'Conversations' as const, icon: Inbox },
  { label: 'Products' as const, icon: Package },
  { label: 'Orders' as const, icon: ShoppingBag },
  { label: 'Knowledge Base' as const, icon: Library },
  { label: 'Analytics' as const, icon: BarChart3 },
  { label: 'Team' as const, icon: Users },
]
const taka = (amount: number) => `৳${amount.toLocaleString('en-BD')}`
const readStored = <T,>(key: string, fallback: T): T => {
  try {
    const stored = localStorage.getItem(key)
    return stored ? JSON.parse(stored) as T : fallback
  } catch {
    return fallback
  }
}
const openModelDatabase = () => new Promise<IDBDatabase>((resolve, reject) => {
  const request = indexedDB.open('assistly-product-models', 1)
  request.onupgradeneeded = () => request.result.createObjectStore('models')
  request.onsuccess = () => resolve(request.result)
  request.onerror = () => reject(request.error ?? new Error('Could not open product model storage'))
})
const saveProductModel = async (productId: string, file: File) => {
  const database = await openModelDatabase()
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction('models', 'readwrite')
    transaction.objectStore('models').put(file, productId)
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not save product model'))
    transaction.onabort = () => reject(transaction.error ?? new Error('Product model save was cancelled'))
  })
  database.close()
}
const loadProductModels = async () => {
  const database = await openModelDatabase()
  const models = await new Promise<Array<[string, Blob]>>((resolve, reject) => {
    const transaction = database.transaction('models', 'readonly')
    const keysRequest = transaction.objectStore('models').getAllKeys()
    const valuesRequest = transaction.objectStore('models').getAll()
    transaction.oncomplete = () => resolve(keysRequest.result.map((key, index) => [String(key), valuesRequest.result[index] as Blob]))
    transaction.onerror = () => reject(transaction.error ?? new Error('Could not load product models'))
  })
  database.close()
  return models
}

function MetricCard({ icon, label, value, change }: { icon: ReactNode; label: string; value: string; change: string }) {
  return <article className="metric-card"><div className="metric-top"><span className="metric-icon">{icon}</span><span className="metric-change">{change}</span></div><strong>{value}</strong><p>{label}</p></article>
}

function App() {
  const [activeNav, setActiveNav] = useState<Screen>('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [data, setData] = useState<DashboardData>(fallbackData)
  const [products, setProducts] = useState(() => readStored('assistly-products-v2', initialProducts))
  const [productModels, setProductModels] = useState<Record<string, string>>({})
  const [viewerProduct, setViewerProduct] = useState<Product | null>(null)
  const [productPage, setProductPage] = useState(1)
  const [categoryFilter, setCategoryFilter] = useState('All categories')
  const [orders, setOrders] = useState(() => readStored('assistly-orders', initialOrders))
  const [cart, setCart] = useState<CartItem[]>(() => readStored('assistly-cart-v2', []))
  const [storeWhatsApp, setStoreWhatsApp] = useState(() => localStorage.getItem('assistly-whatsapp') ?? '')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerAddress, setCustomerAddress] = useState('')
  const [customerDistrict, setCustomerDistrict] = useState('Dhaka')
  const [paymentMethod, setPaymentMethod] = useState<'SSLCOMMERZ demo' | 'Cash on delivery'>('SSLCOMMERZ demo')
  const [lastOrder, setLastOrder] = useState<Order | null>(() => {
    const paymentOrderId = new URLSearchParams(window.location.search).get('payment')
    return paymentOrderId ? orders.find((item) => item.id === paymentOrderId) ?? null : null
  })
  const [knowledgeBases, setKnowledgeBases] = useState(fallbackData.knowledgeBases)
  const [team, setTeam] = useState(['Saifur Ahmed', 'Nadia Karim', 'Tanvir Hasan'])
  const [dialog, setDialog] = useState<Dialog>(() => lastOrder ? 'payment' : null)
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [search, setSearch] = useState('')
  const [conversationFilter, setConversationFilter] = useState('All')
  const [productName, setProductName] = useState('')
  const [productPrice, setProductPrice] = useState('')
  const [productStock, setProductStock] = useState('')
  const [sourceName, setSourceName] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<Array<{ from: 'store' | 'assistant'; text: string }>>([
    { from: 'assistant', text: 'Hi! I can help with product availability, delivery, returns, and order questions. Try asking about the Classic Panjabi or shipping.' },
  ])
  const [notice, setNotice] = useState('')
  const [darkMode, setDarkMode] = useState(false)
  const [automationEnabled, setAutomationEnabled] = useState(false)

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL ?? 'http://localhost:4000'}/api/v1/dashboard`)
      .then((response) => response.ok ? response.json() : Promise.reject())
      .then((dashboard: DashboardData) => {
        setData(dashboard)
        setKnowledgeBases(dashboard.knowledgeBases)
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 3000)
    return () => window.clearTimeout(timeout)
  }, [notice])

  useEffect(() => { localStorage.setItem('assistly-products-v2', JSON.stringify(products)) }, [products])
  useEffect(() => { localStorage.setItem('assistly-orders', JSON.stringify(orders)) }, [orders])
  useEffect(() => { localStorage.setItem('assistly-cart-v2', JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem('assistly-whatsapp', storeWhatsApp) }, [storeWhatsApp])
  useEffect(() => {
    let active = true
    let loadedUrls: string[] = []
    loadProductModels().then((models) => {
      if (!active) return
      const entries = models.map(([id, blob]) => [id, URL.createObjectURL(blob)] as const)
      loadedUrls = entries.map(([, url]) => url)
      setProductModels(Object.fromEntries(entries))
    }).catch(() => {
      if (active) setNotice('Could not load saved 3D models. Check browser storage and try again.')
    })
    return () => {
      active = false
      loadedUrls.forEach(URL.revokeObjectURL)
    }
  }, [])

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)
  const cartLines = cart.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId)
    return product ? [{ product, quantity: item.quantity }] : []
  })
  const subtotal = cartLines.reduce((total, line) => total + line.product.price * line.quantity, 0)
  const deliveryFee = customerDistrict === 'Dhaka' ? 80 : 130
  const checkoutTotal = subtotal + deliveryFee

  const navigate = (screen: Screen) => {
    setActiveNav(screen)
    setSidebarOpen(false)
    setSearch('')
  }

  const openConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation)
    setDialog('conversation')
  }

  const changeConversationStatus = (status: Conversation['status']) => {
    if (!selectedConversation) return
    const updated = { ...selectedConversation, status }
    setData((current) => ({
      ...current,
      conversations: current.conversations.map((item) => item.id === updated.id ? updated : item),
    }))
    setSelectedConversation(updated)
    setNotice(`Conversation ${status}`)
  }

  const addProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (products.length >= 1000) {
      setNotice('Product catalog limit reached (1,000 items)')
      return
    }
    const price = Number(productPrice)
    const stock = Number(productStock)
    if (!productName.trim() || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) return
    setProducts((items) => items.length >= 1000 ? items : [{ id: `PR-${String(items.length + 1).padStart(4, '0')}`, name: productName.trim(), sku: `NEW-${Date.now().toString().slice(-5)}`, price, stock, category: 'New arrivals' }, ...items])
    setProductName('')
    setProductPrice('')
    setProductStock('')
    setDialog(null)
    setNotice('Product added to your demo catalog')
  }

  const attachProductModel = async (product: Product, file?: File) => {
    if (!file) return
    const extension = file.name.split('.').pop()?.toLowerCase()
    if (!extension || !['glb', 'gltf'].includes(extension)) {
      setNotice('Choose a .glb or .gltf 3D model file')
      return
    }
    if (file.size > 50 * 1024 * 1024) {
      setNotice('3D model must be smaller than 50 MB')
      return
    }
    try {
      await saveProductModel(product.id, file)
      const url = URL.createObjectURL(file)
      setProductModels((models) => {
        if (models[product.id]) URL.revokeObjectURL(models[product.id])
        return { ...models, [product.id]: url }
      })
      setViewerProduct(product)
      setDialog('model')
      setNotice(`${product.name} 3D model saved in this browser`)
    } catch (error) {
      console.error('Product 3D model upload failed', error)
      setNotice('Could not save this model in browser storage')
    }
  }

  const addToCart = (product: Product) => {
    if (product.stock < 1) return
    setCart((items) => {
      const existing = items.find((item) => item.productId === product.id)
      const currentQuantity = existing?.quantity ?? 0
      if (currentQuantity >= product.stock) {
        setNotice(`Only ${product.stock} in stock`)
        return items
      }
      return existing
        ? items.map((item) => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...items, { productId: product.id, quantity: 1 }]
    })
    setNotice(`${product.name} added to cart`)
  }

  const updateCartQuantity = (product: Product, quantity: number) => {
    setCart((items) => quantity < 1
      ? items.filter((item) => item.productId !== product.id)
      : items.map((item) => item.productId === product.id ? { ...item, quantity: Math.min(quantity, product.stock) } : item))
  }

  const createStoreOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!cartLines.length) return
    const phone = customerPhone.replace(/\D/g, '')
    if (!/^01[3-9]\d{8}$/.test(phone)) {
      setNotice('Enter a valid Bangladesh mobile number, e.g. 01712345678')
      return
    }
    const id = `ORD-${String(Date.now()).slice(-7)}`
    const paymentUrl = paymentMethod === 'SSLCOMMERZ demo'
      ? `${window.location.origin}/?payment=${encodeURIComponent(id)}`
      : undefined
    const order: Order = {
      id,
      customer: customerName.trim(),
      item: cartLines.map(({ product, quantity }) => `${product.name} × ${quantity}`).join(', '),
      total: checkoutTotal,
      status: 'New',
      paymentMethod,
      paymentStatus: paymentMethod === 'SSLCOMMERZ demo' ? 'Unpaid' : 'Pay on delivery',
      paymentUrl,
      phone,
      address: customerAddress.trim(),
      district: customerDistrict,
      deliveryFee,
    }
    setOrders((items) => [order, ...items])
    setProducts((items) => items.map((product) => {
      const line = cartLines.find((entry) => entry.product.id === product.id)
      return line ? { ...product, stock: Math.max(0, product.stock - line.quantity) } : product
    }))
    setCart([])
    setLastOrder(order)
    setDialog('orderConfirmation')
  }

  const orderWhatsAppUrl = (order: Order) => {
    const message = [
      `Hello Dhaka Style Store, I placed order ${order.id}.`,
      `Items: ${order.item}`,
      `Total: ${taka(order.total)} (delivery ${taka(order.deliveryFee ?? 0)})`,
      `Customer: ${order.customer}, ${order.phone}`,
      `Address: ${order.address}, ${order.district}`,
      order.paymentUrl ? `Demo payment link: ${order.paymentUrl} (sandbox/demo only)` : 'Payment: Cash on delivery',
    ].join('\n')
    const number = storeWhatsApp.replace(/\D/g, '')
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
  }

  const markDemoPaymentPaid = () => {
    if (!lastOrder) return
    const paidOrder = { ...lastOrder, paymentStatus: 'Paid' as const }
    setOrders((items) => items.map((item) => item.id === paidOrder.id ? paidOrder : item))
    setLastOrder(paidOrder)
    setDialog(null)
    window.history.replaceState({}, '', window.location.pathname)
    setNotice('Demo payment marked paid — no money was collected')
  }

  const addSource = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!sourceName.trim()) return
    setKnowledgeBases((items) => [{ id: String(Date.now()), name: sourceName.trim(), documents: 1, status: 'Synced' }, ...items])
    setSourceName('')
    setDialog(null)
    setNotice('Knowledge source added')
  }

  const inviteMember = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!inviteEmail.trim() || !inviteEmail.includes('@')) return
    setTeam((members) => [...members, inviteEmail.trim()])
    setInviteEmail('')
    setDialog(null)
    setNotice('Team invitation added to demo')
  }

  const sendChat = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const question = chatInput.trim()
    if (!question) return
    const normalized = question.toLowerCase()
    let answer = 'I can help with product details, order status, delivery, or returns. For a real store, connect your AI provider and order system to answer live customer data.'
    if (normalized.includes('panjabi') || normalized.includes('product') || normalized.includes('stock') || normalized.includes('available')) {
      answer = 'The Classic Panjabi is ৳2,490 and currently has 34 items in stock. Ask our team to check a particular size or color.'
    } else if (normalized.includes('delivery') || normalized.includes('shipping')) {
      answer = 'Inside Dhaka, delivery usually takes 1–2 business days; outside Dhaka, allow 3–5 business days. Delivery fees are calculated at checkout.'
    } else if (normalized.includes('return') || normalized.includes('refund')) {
      answer = 'Unused items can be returned within 7 days of delivery. Please keep the original packaging and contact support with your order number.'
    } else if (normalized.includes('order') || normalized.includes('track')) {
      answer = 'Please share your order number and the phone number used at checkout so the support team can securely check its status.'
    }
    setChatMessages((messages) => [...messages, { from: 'store', text: question }, { from: 'assistant', text: answer }])
    setChatInput('')
  }

  const filteredConversations = data.conversations.filter((item) => {
    const matchesSearch = `${item.customerName} ${item.preview} ${item.id}`.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = conversationFilter === 'All' || item.status === conversationFilter.toLowerCase()
    return matchesSearch && matchesStatus
  })
  const filteredProducts = products.filter((item) =>
    `${item.name} ${item.sku} ${item.category}`.toLowerCase().includes(search.toLowerCase())
    && (categoryFilter === 'All categories' || item.category === categoryFilter))
  const productPageSize = 24
  const productPageCount = Math.max(1, Math.ceil(filteredProducts.length / productPageSize))
  const currentProductPage = Math.min(productPage, productPageCount)
  const visibleProducts = filteredProducts.slice((currentProductPage - 1) * productPageSize, currentProductPage * productPageSize)
  const productCategoryOptions = Array.from(new Set(products.map((product) => product.category)))
  const filteredOrders = orders.filter((item) => `${item.id} ${item.customer} ${item.item}`.toLowerCase().includes(search.toLowerCase()))

  const heading: Record<Screen, { title: string; subtitle: string }> = {
    Overview: { title: 'Good morning, Saifur', subtitle: 'Here is what is happening with your store today.' },
    Conversations: { title: 'Conversations', subtitle: 'Manage customer questions from every support channel.' },
    Products: { title: 'Product catalog', subtitle: 'Products your AI assistant can recommend to shoppers.' },
    Orders: { title: 'Orders', subtitle: 'Review recent purchases and help customers with delivery.' },
    'Knowledge Base': { title: 'Knowledge base', subtitle: 'Store policies and product details used by your AI assistant.' },
    Analytics: { title: 'Store analytics', subtitle: 'Understand support volume and AI performance.' },
    Team: { title: 'Your team', subtitle: 'Manage the people who help your customers.' },
    Settings: { title: 'Settings', subtitle: 'Configure your demo workspace preferences.' },
    'Help center': { title: 'Help center', subtitle: 'Get started with your e-commerce support assistant.' },
  }

  return (
    <div className={`app-shell ${darkMode ? 'dark-mode' : ''}`}>
      {sidebarOpen && <button className="sidebar-backdrop" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand"><span className="brand-mark"><Bot size={20} /></span><span>Assistly</span><button className="close-sidebar" aria-label="Close menu" onClick={() => setSidebarOpen(false)}><X size={18} /></button></div>
        <div className="store-label">DEMO WORKSPACE</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${activeNav === label ? 'active' : ''}`} onClick={() => navigate(label)}><Icon size={18} /><span>{label}</span></button>)}
        </nav>
        <div className="sidebar-bottom">
          <button className={`nav-item ${activeNav === 'Help center' ? 'active' : ''}`} onClick={() => navigate('Help center')}><CircleHelp size={18} /><span>Help center</span></button>
          <button className={`nav-item ${activeNav === 'Settings' ? 'active' : ''}`} onClick={() => navigate('Settings')}><Settings size={18} /><span>Settings</span></button>
          <div className="workspace-user"><div className="avatar">SA</div><div><strong>Saifur Ahmed</strong><span>Admin</span></div><ChevronDown size={16} /></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" aria-label="Open menu" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
          <div className="workspace-selector"><span className="workspace-icon">D</span><span>Dhaka Style Store</span><ChevronDown size={15} /></div>
          <div className="topbar-actions"><button className="cart-button" onClick={() => cart.length ? setDialog('checkout') : navigate('Products')} aria-label={`Cart, ${cartCount} items`}><ShoppingBag size={17} /><span>Cart</span><b>{cartCount}</b></button><button className="icon-button" aria-label="Toggle dark mode" onClick={() => setDarkMode((value) => !value)}><Moon size={18} /></button><button className="new-chat-button" onClick={() => setDialog('ai')}><Sparkles size={16} /> Test AI</button></div>
        </header>

        <div className="page-content">
          <section className="page-heading"><div><p className="eyebrow">ECOMMERCE SUPPORT · DEMO STORE</p><h1>{heading[activeNav].title}</h1><p>{heading[activeNav].subtitle}</p></div>
            {activeNav === 'Overview' && <button className="primary-button" onClick={() => setDialog('automation')}><Zap size={16} /> Create automation</button>}
            {activeNav === 'Products' && <button className="primary-button" disabled={products.length >= 1000} onClick={() => setDialog('product')}><Plus size={16} /> {products.length >= 1000 ? 'Catalog full' : 'Add product'}</button>}
            {activeNav === 'Knowledge Base' && <button className="primary-button" onClick={() => setDialog('source')}><Plus size={16} /> Add source</button>}
            {activeNav === 'Team' && <button className="primary-button" onClick={() => setDialog('invite')}><Plus size={16} /> Invite member</button>}
          </section>

          {activeNav === 'Overview' && <>
            <section className="metrics-grid" aria-label="Store support metrics">
              <MetricCard icon={<MessageSquareText />} label="Customer conversations" value={data.metrics.totalConversations.toLocaleString()} change="+12.5%" />
              <MetricCard icon={<Bot />} label="AI resolution rate" value={`${data.metrics.aiResolutionRate}%`} change="+4.2%" />
              <MetricCard icon={<ShoppingBag />} label="Orders supported" value={orders.length.toLocaleString()} change="+8.1%" />
              <MetricCard icon={<Headphones />} label="Avg. response time" value={data.metrics.averageResponseTime} change="-0.4s" />
            </section>
            <section className="dashboard-grid">
              <article className="panel chart-panel"><div className="panel-header"><div><h2>Customer conversations</h2><p>Last 7 days</p></div><span className="subtle-label">All channels</span></div>
                <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data.chart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}><defs><linearGradient id="conversationFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="var(--primary)" stopOpacity={0.28} /><stop offset="95%" stopColor="var(--primary)" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#8b92a7', fontSize: 12 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b92a7', fontSize: 12 }} /><Tooltip /><Area type="monotone" dataKey="conversations" stroke="var(--primary)" strokeWidth={3} fill="url(#conversationFill)" /></AreaChart></ResponsiveContainer></div>
              </article>
              <article className="panel ai-panel"><div className="ai-icon"><Sparkles size={24} /></div><span className="status-dot">AI demo is ready</span><h2>{data.metrics.aiResolutionRate}% resolution</h2><p>Help shoppers find products, check delivery details, and understand store policies.</p><button onClick={() => setDialog('ai')}>Try a sample question <ArrowLeft size={13} /></button></article>
            </section>
            <section className="dashboard-grid lower-grid">
              <article className="panel conversations-panel"><div className="panel-header"><div><h2>Recent conversations</h2><p>Latest shopper activity</p></div><button className="text-button" onClick={() => navigate('Conversations')}>View all</button></div><ConversationList conversations={data.conversations} onSelect={openConversation} /></article>
              <article className="panel sources-panel"><div className="panel-header"><div><h2>Store knowledge</h2><p>AI training content</p></div><button className="text-button" onClick={() => navigate('Knowledge Base')}>Manage</button></div><SourceList sources={knowledgeBases} /></article>
            </section>
          </>}

          {activeNav === 'Conversations' && <section className="panel full-panel"><div className="list-toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Search shoppers or messages" /><select value={conversationFilter} onChange={(event) => setConversationFilter(event.target.value)} aria-label="Filter conversations"><option>All</option><option>Active</option><option>Resolved</option><option>Escalated</option></select></div><ConversationList conversations={filteredConversations} onSelect={openConversation} /></section>}

          {activeNav === 'Products' && <section className="panel full-panel">
            <div className="list-toolbar product-toolbar">
              <SearchBox value={search} onChange={(value) => { setSearch(value); setProductPage(1) }} placeholder="Search products or SKU" />
              <select aria-label="Filter product category" value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setProductPage(1) }}>
                <option>All categories</option>{productCategoryOptions.map((category) => <option key={category}>{category}</option>)}
              </select>
              <span className="subtle-label">{products.length.toLocaleString()} / 1,000 products · BDT · {filteredProducts.length.toLocaleString()} shown</span>
            </div>
            <div className="products-grid">{visibleProducts.map((product) => {
              const quantity = cart.find((line) => line.productId === product.id)?.quantity ?? 0
              const modelUrl = productModels[product.id]
              return <article className="product-card" key={product.id}>
                <div className={`product-card-image ${modelUrl ? 'has-model' : ''}`}>
                  {modelUrl ? <button className="model-preview-button" onClick={() => { setViewerProduct(product); setDialog('model') }}><Package size={30} /><span>Interactive 3D model</span></button> : <><Package size={30} /><span>{product.category}</span></>}
                </div>
                <div className="product-card-body">
                  <div className="product-card-title"><h2>{product.name}</h2><span className={`stock-badge ${product.stock < 10 ? 'low-stock' : ''}`}>{product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}</span></div>
                  <p className="product-sku">SKU: {product.sku}</p>
                  <div className="product-card-footer"><strong>{taka(product.price)}</strong><button className="primary-button add-cart-button" disabled={product.stock === 0 || quantity >= product.stock} onClick={() => addToCart(product)}><Plus size={15} />{quantity ? `Add more (${quantity})` : 'Add to cart'}</button></div>
                  <div className="product-model-actions">
                    {modelUrl && <button className="model-view-link" onClick={() => { setViewerProduct(product); setDialog('model') }}>View 3D</button>}
                    <label className="model-upload-link">{modelUrl ? 'Replace model' : 'Upload 3D model'}<input type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" onChange={(event) => { void attachProductModel(product, event.target.files?.[0]); event.currentTarget.value = '' }} /></label>
                  </div>
                </div>
              </article>
            })}{filteredProducts.length === 0 && <EmptyState title="No products found" detail="Try another search or add a product to your catalog." />}</div>
            {filteredProducts.length > productPageSize && <nav className="product-pagination" aria-label="Product pages"><button className="secondary-button" disabled={currentProductPage <= 1} onClick={() => setProductPage((page) => Math.max(1, page - 1))}>Previous</button><span>Page {currentProductPage} of {productPageCount.toLocaleString()}</span><button className="secondary-button" disabled={currentProductPage >= productPageCount} onClick={() => setProductPage((page) => Math.min(productPageCount, page + 1))}>Next</button></nav>}
            <div className="commerce-note"><Truck size={16} /><span>Sample delivery: ৳80 inside Dhaka, ৳130 outside Dhaka. Upload a .glb model to enable interactive 3D preview for a product.</span></div>
          </section>}

          {activeNav === 'Orders' && <section className="panel full-panel"><div className="list-toolbar"><SearchBox value={search} onChange={setSearch} placeholder="Search order or customer" /><span className="subtle-label">{orders.length} orders · amounts in BDT</span></div><div className="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Fulfilment</th><th>Payment</th><th>Payment link</th><th>Update status</th></tr></thead><tbody>{filteredOrders.map((order) => <tr key={order.id}><td><strong>{order.id}</strong></td><td>{order.customer}{order.phone && <small className="table-subtext">{order.phone} · {order.district}</small>}</td><td>{order.item}</td><td>{taka(order.total)}</td><td><span className={`order-badge ${order.status.toLowerCase()}`}>{order.status}</span></td><td><span className={`payment-badge ${(order.paymentStatus ?? 'Unpaid').toLowerCase().replaceAll(' ', '-')}`}>{order.paymentStatus ?? 'Legacy demo'}</span><small className="table-subtext">{order.paymentMethod ?? 'Sample order'}</small></td><td>{order.paymentUrl ? <a className="link-button" href={order.paymentUrl}>Open demo link</a> : <span className="subtle-label">—</span>}</td><td><select aria-label={`Update ${order.id} status`} value={order.status} onChange={(event) => setOrders((list) => list.map((item) => item.id === order.id ? { ...item, status: event.target.value as Order['status'] } : item))}><option>New</option><option>Processing</option><option>Shipped</option><option>Delivered</option></select></td></tr>)}</tbody></table></div><div className="commerce-note"><CreditCard size={16} /><span>SSLCOMMERZ is not connected. These demo links do not collect real payments; a secure server-side gateway integration and verified callbacks are still required.</span></div></section>}

          {activeNav === 'Knowledge Base' && <section className="panel full-panel"><div className="source-list source-list-full"><SourceList sources={knowledgeBases} /></div><div className="knowledge-tip"><Sparkles size={18} /><div><strong>Connect your store knowledge</strong><p>Add your product catalog, delivery fees, return policy, and FAQs so the assistant can answer consistently.</p></div><button className="text-button" onClick={() => setDialog('source')}>Add a source</button></div></section>}

          {activeNav === 'Analytics' && <><section className="metrics-grid"><MetricCard icon={<MessageSquareText />} label="Conversations this week" value="2,847" change="+12.5%" /><MetricCard icon={<Bot />} label="AI resolved" value="72.4%" change="+4.2%" /><MetricCard icon={<UserRound />} label="Shoppers helped" value="1,248" change="+8.1%" /><MetricCard icon={<Truck />} label="Order questions" value="684" change="+6.3%" /></section><article className="panel chart-panel analytics-chart"><div className="panel-header"><div><h2>Support volume trend</h2><p>Customer messages across your store channels</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data.chart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" /><XAxis dataKey="day" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip /><Area dataKey="conversations" stroke="var(--primary)" fill="var(--primary-soft)" /></AreaChart></ResponsiveContainer></div></article></>}

          {activeNav === 'Team' && <section className="panel full-panel"><div className="panel-header"><div><h2>Store support team</h2><p>People with access to your workspace</p></div><span className="subtle-label">{team.length} members</span></div><div className="team-list">{team.map((member, index) => <div className="team-row" key={`${member}-${index}`}><div className="customer-avatar">{member.split(/[@ .]/).filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}</div><div><strong>{member}</strong><p>{index === 0 ? 'Workspace admin' : member.includes('@') ? 'Invitation pending' : 'Support agent'}</p></div><span className="team-role">{index === 0 ? 'Admin' : 'Agent'}</span></div>)}</div></section>}

          {activeNav === 'Settings' && <section className="panel settings-panel"><h2>Workspace preferences</h2><p>Customize how your store support workspace behaves.</p><label className="setting-row"><span><strong>Dark appearance</strong><small>Use a darker theme for this browser session.</small></span><input type="checkbox" checked={darkMode} onChange={(event) => setDarkMode(event.target.checked)} /></label><label className="setting-row"><span><strong>AI handover notifications</strong><small>Notify your team when a conversation needs a person.</small></span><input type="checkbox" defaultChecked /></label><label className="setting-row"><span><strong>Store WhatsApp number</strong><small>Include country code, digits only (example: 8801XXXXXXXXX).</small></span><input className="settings-input" value={storeWhatsApp} onChange={(event) => setStoreWhatsApp(event.target.value)} placeholder="8801XXXXXXXXX" /></label><button className="primary-button" onClick={() => setNotice('Workspace settings saved in this browser')}>Save changes</button></section>}

          {activeNav === 'Help center' && <section className="help-grid"><article className="panel help-card"><div className="source-icon"><ShoppingBag size={19} /></div><h2>Connect your store catalog</h2><p>Add products and prices so the demo assistant can answer shopper questions accurately.</p><button className="text-button" onClick={() => navigate('Products')}>Open products</button></article><article className="panel help-card"><div className="source-icon"><MessageSquareText size={19} /></div><h2>Try the customer assistant</h2><p>Test sample questions about product stock, delivery, orders, and returns.</p><button className="text-button" onClick={() => setDialog('ai')}>Open AI demo</button></article><article className="panel help-card"><div className="source-icon"><Library size={19} /></div><h2>Teach the assistant your policies</h2><p>Add delivery information, return rules, or answers to common customer questions.</p><button className="text-button" onClick={() => navigate('Knowledge Base')}>Manage knowledge</button></article><article className="panel help-card"><div className="source-icon"><Users size={19} /></div><h2>Bring in your support team</h2><p>Invite an agent so people can take over conversations that need a human.</p><button className="text-button" onClick={() => navigate('Team')}>View team</button></article></section>}
        </div>
      </main>

      {notice && <div className="toast"><Check size={16} />{notice}</div>}
      {dialog && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(null) }}><section className={`modal ${dialog === 'ai' ? 'chat-modal' : ''}`} role="dialog" aria-modal="true">
        <div className="modal-header"><div><h2>{dialog === 'ai' ? 'Test your store assistant' : dialog === 'product' ? 'Add a product' : dialog === 'source' ? 'Add a knowledge source' : dialog === 'invite' ? 'Invite a teammate' : dialog === 'automation' ? 'Create an automation' : dialog === 'checkout' ? 'Checkout' : dialog === 'orderConfirmation' ? 'Order created' : dialog === 'payment' ? 'Demo payment page' : dialog === 'model' ? `${viewerProduct?.name ?? 'Product'} · 3D view` : selectedConversation?.customerName}</h2><p>{dialog === 'ai' ? 'Local demo · sample answers, no AI provider connected' : dialog === 'conversation' ? `${selectedConversation?.id} · ${selectedConversation?.channel} · order ${selectedConversation?.order ?? 'not linked'}` : dialog === 'checkout' ? 'Bangladesh delivery · amounts in BDT' : dialog === 'payment' ? 'SSLCOMMERZ sandbox simulation · no real payment is collected' : dialog === 'model' ? 'Drag to rotate · scroll to zoom' : dialog === 'orderConfirmation' ? 'The order is saved in this browser demo.' : 'Changes are saved in this browser demo.'}</p></div><button className="icon-button" aria-label="Close dialog" onClick={() => setDialog(null)}><X size={18} /></button></div>
        {dialog === 'ai' && <><div className="chat-messages">{chatMessages.map((message, index) => <div className={`chat-bubble ${message.from}`} key={`${index}-${message.text}`}>{message.text}</div>)}</div><form className="chat-form" onSubmit={sendChat}><input autoFocus value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Ask about a product, order, or policy..." /><button className="primary-button" aria-label="Send message"><Send size={16} /></button></form></>}
        {dialog === 'product' && <form className="modal-form" onSubmit={addProduct}><label>Product name<input autoFocus required value={productName} onChange={(event) => setProductName(event.target.value)} placeholder="e.g. Linen Panjabi" /></label><div className="form-row"><label>Price (BDT)<input required type="number" min="1" value={productPrice} onChange={(event) => setProductPrice(event.target.value)} placeholder="1990" /></label><label>Stock quantity<input required type="number" min="0" step="1" value={productStock} onChange={(event) => setProductStock(event.target.value)} placeholder="20" /></label></div><button className="primary-button"><Plus size={15} /> Add product</button></form>}
        {dialog === 'source' && <form className="modal-form" onSubmit={addSource}><label>Source name<input autoFocus required value={sourceName} onChange={(event) => setSourceName(event.target.value)} placeholder="e.g. Delivery & returns policy" /></label><p className="form-hint">This demo adds a sample source entry. File uploads and AI indexing are not connected yet.</p><button className="primary-button"><Plus size={15} /> Add source</button></form>}
        {dialog === 'invite' && <form className="modal-form" onSubmit={inviteMember}><label>Teammate email<input autoFocus required type="email" value={inviteEmail} onChange={(event) => setInviteEmail(event.target.value)} placeholder="agent@yourstore.com" /></label><p className="form-hint">This demo records the invitation locally; it does not send an email.</p><button className="primary-button"><Mail size={15} /> Add teammate</button></form>}
        {dialog === 'automation' && <div className="modal-form"><div className="automation-preview"><Zap size={19} /><div><strong>After-hours order questions</strong><p>Reply with delivery and tracking instructions when your team is offline.</p></div></div><button className="primary-button" onClick={() => { setAutomationEnabled(true); setDialog(null); setNotice('After-hours demo automation enabled') }}><Check size={15} />{automationEnabled ? 'Enable again' : 'Enable demo automation'}</button></div>}
        {dialog === 'checkout' && <form className="checkout-form" onSubmit={createStoreOrder}>
          <div className="checkout-items">{cartLines.map(({ product, quantity }) => <div className="checkout-item" key={product.id}><div><strong>{product.name}</strong><span>{taka(product.price)} each</span></div><div className="quantity-control"><button type="button" aria-label={`Remove one ${product.name}`} onClick={() => updateCartQuantity(product, quantity - 1)}>−</button><span>{quantity}</span><button type="button" aria-label={`Add one ${product.name}`} onClick={() => updateCartQuantity(product, quantity + 1)}>+</button></div><strong>{taka(product.price * quantity)}</strong></div>)}</div>
          <div className="checkout-totals"><div><span>Subtotal</span><strong>{taka(subtotal)}</strong></div><div><span>Delivery ({customerDistrict === 'Dhaka' ? 'inside Dhaka' : 'outside Dhaka'})</span><strong>{taka(deliveryFee)}</strong></div><div className="total-line"><span>Total</span><strong>{taka(checkoutTotal)}</strong></div></div>
          <div className="form-divider" />
          <div className="checkout-fields"><label>Customer name<input autoFocus required value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Your full name" /></label><label>Bangladesh mobile number<input required inputMode="tel" value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} placeholder="01XXXXXXXXX" /></label><label>Delivery district<select value={customerDistrict} onChange={(event) => setCustomerDistrict(event.target.value)}><option>Dhaka</option><option>Chattogram</option><option>Other district</option></select></label><label>Full delivery address<textarea required rows={2} value={customerAddress} onChange={(event) => setCustomerAddress(event.target.value)} placeholder="House, road, area, district" /></label></div>
          <div className="payment-choice-label">Payment method</div><label className={`payment-option ${paymentMethod === 'SSLCOMMERZ demo' ? 'selected' : ''}`}><input type="radio" name="payment" checked={paymentMethod === 'SSLCOMMERZ demo'} onChange={() => setPaymentMethod('SSLCOMMERZ demo')} /><CreditCard size={18} /><span><strong>Online payment link</strong><small>SSLCOMMERZ demo · test only, not a live payment</small></span></label><label className={`payment-option ${paymentMethod === 'Cash on delivery' ? 'selected' : ''}`}><input type="radio" name="payment" checked={paymentMethod === 'Cash on delivery'} onChange={() => setPaymentMethod('Cash on delivery')} /><Truck size={18} /><span><strong>Cash on delivery</strong><small>Customer pays the delivery agent on receipt</small></span></label>
          <button className="primary-button checkout-submit"><ShoppingBag size={16} />Place order · {taka(checkoutTotal)}</button>
        </form>}
        {dialog === 'orderConfirmation' && lastOrder && <div className="order-confirmation"><div className="confirmation-icon"><Check size={24} /></div><h3>Order {lastOrder.id}</h3><p>{lastOrder.item}</p><div className="confirmation-total"><span>Total including delivery</span><strong>{taka(lastOrder.total)}</strong></div><div className="confirmation-status"><span>Payment</span><strong>{lastOrder.paymentStatus}</strong></div>{lastOrder.paymentUrl && <div className="payment-link-box"><div><CreditCard size={17} /><span><strong>SSLCOMMERZ demo payment link</strong><small>Demo only. Merchant sandbox credentials are not connected.</small></span></div><a href={lastOrder.paymentUrl}>{lastOrder.paymentUrl}</a></div>}<div className="confirmation-actions"><a className="whatsapp-order-button" href={orderWhatsAppUrl(lastOrder)} target="_blank" rel="noreferrer"><MessageSquareText size={16} />Send order via WhatsApp</a>{lastOrder.paymentUrl && <a className="secondary-button link-button" href={lastOrder.paymentUrl}>Open payment link</a>}</div><p className="form-hint">WhatsApp opens a pre-filled message for you to review and send. This demo does not send messages automatically or collect money.</p></div>}
        {dialog === 'payment' && lastOrder && <div className="demo-payment"><div className="payment-brand"><span className="ssl-mark"><CreditCard size={18} /></span><div><strong>Secure checkout demo</strong><small>SSLCOMMERZ integration preview</small></div></div><div className="demo-payment-total"><span>Amount due · {lastOrder.id}</span><strong>{taka(lastOrder.total)}</strong></div><div className="payment-methods"><span>bKash</span><span>Nagad</span><span>Rocket</span><span>Visa / Mastercard</span></div><div className="sandbox-warning"><strong>Demo only — not a real payment page.</strong><p>This preview does not contact SSLCOMMERZ, accept card/mobile wallet details, or move money. A server-side SSLCOMMERZ integration and verified callback flow must be implemented and configured before real or sandbox checkout can work.</p></div><button className="primary-button checkout-submit" onClick={markDemoPaymentPaid}><Check size={16} />Simulate successful payment</button><button className="text-button payment-cancel" onClick={() => { setDialog(null); window.history.replaceState({}, '', window.location.pathname) }}>Cancel and return to store</button></div>}
        {dialog === 'model' && viewerProduct && productModels[viewerProduct.id] && <div className="model-viewer-content"><ProductModelViewer key={viewerProduct.id} src={productModels[viewerProduct.id]} /><div className="model-viewer-caption"><strong>{viewerProduct.name}</strong><span>{taka(viewerProduct.price)} · SKU {viewerProduct.sku}</span></div></div>}
        {dialog === 'conversation' && selectedConversation && <div className="conversation-detail"><div className="detail-customer"><div className="customer-avatar">{selectedConversation.customerName.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div><div><strong>{selectedConversation.customerName}</strong><p>{selectedConversation.createdAt} · {selectedConversation.channel}</p></div></div><div className="detail-message"><span>Customer message</span><p>{selectedConversation.preview}</p></div><div className="order-context"><ShoppingBag size={17} /><div><strong>{selectedConversation.order ? `Related order ${selectedConversation.order}` : 'No linked order in this demo'}</strong><p>View the Orders menu to update an order fulfilment status.</p></div></div><div className="detail-actions"><button className="secondary-button" onClick={() => changeConversationStatus('escalated')}>Escalate to agent</button><button className="primary-button" onClick={() => changeConversationStatus('resolved')}><Check size={15} /> Mark resolved</button></div></div>}
      </section></div>}
    </div>
  )
}

function ProductModelViewer({ src }: { src: string }) {
  const host = useRef<HTMLDivElement>(null)
  const [loadError, setLoadError] = useState(false)
  useEffect(() => {
    let active = true
    let viewer: HTMLElement | undefined
    import('@google/model-viewer').then(() => {
      if (!active) return
      viewer = document.createElement('model-viewer')
      viewer.setAttribute('src', src)
      viewer.setAttribute('camera-controls', '')
      viewer.setAttribute('auto-rotate', '')
      viewer.setAttribute('shadow-intensity', '1')
      viewer.setAttribute('alt', 'Interactive 3D product model')
      host.current?.replaceChildren(viewer)
    }).catch((error: unknown) => {
      console.error('Could not load 3D product viewer', error)
      setLoadError(true)
    })
    return () => {
      active = false
      viewer?.remove()
    }
  }, [src])
  return <div className="model-viewer-host" ref={host}>{loadError && <p className="model-viewer-error">3D viewer could not load. Check your connection and reopen this product.</p>}</div>
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <label className="search-box"><Search size={17} /><input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></label>
}

function ConversationList({ conversations, onSelect }: { conversations: Conversation[]; onSelect: (conversation: Conversation) => void }) {
  if (!conversations.length) return <EmptyState title="No conversations found" detail="Try changing the status filter or search term." />
  return <div className="conversation-list">{conversations.map((conversation) => <button className="conversation-row" key={conversation.id} onClick={() => onSelect(conversation)}><div className="customer-avatar">{conversation.customerName.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div><div className="conversation-main"><div><strong>{conversation.customerName}</strong><span>{conversation.createdAt}</span></div><p>{conversation.preview}</p></div><span className={`status-badge ${conversation.status}`}>{conversation.status}</span></button>)}</div>
}

function SourceList({ sources }: { sources: KnowledgeBase[] }) {
  return <div className="source-list">{sources.map((source) => <div className="source-row" key={source.id}><div className="source-icon"><Library size={17} /></div><div><strong>{source.name}</strong><p>{source.documents} {source.documents === 1 ? 'document' : 'documents'}</p></div><span>{source.status}</span></div>)}</div>
}

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="empty-state"><Package size={24} /><strong>{title}</strong><p>{detail}</p></div>
}

export default App
