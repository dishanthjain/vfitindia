import { JarViewer, jars } from './JarCollection'
import { BusinessDetails, CookieNotice, GrievanceDetails, LegalPage, legalLinks } from './Legal'
import { requiresVaranasiDelivery } from '../shared/service-area.mjs'
import products from '../shared/catalog.json'
import Checkout, { cartTotals } from './Checkout'
import FoodGallery from './FoodGallery'
import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { ArrowDown, ArrowUpRight, ChevronDown, Instagram, Linkedin, Menu, Minus, Plus, ShoppingBag, X } from 'lucide-react'

type PackOption = { label:string; price:number }; type Product = { id:number; name:string; price:number; image:string; badge?:string; category:string; subtitle:string; description:string; packOptions?:PackOption[]; jarId?:string }
const recipes = [
 {title:'Peanut Butter Oats',tag:'EVERYDAY STAPLES',image:'/images/peanut-butter.jpg',description:'Warm steel-cut oats swirled with crunchy peanut butter, fresh banana slices, and a pinch of ground cinnamon for a morning protein boost.'},
 {title:'Golden Thandai Shake',tag:'EVERYDAY STAPLES',image:'/images/thandai.jpg',description:'A refreshing dairy-free shake blending creamy soy milk, almonds, and traditional Varanasi Thandai spices for clean, sustained energy.'},
 {title:'Creamy Soy Kadhi',tag:'EVERYDAY STAPLES',image:'/images/tofu-bhurji.jpg',description:'A modern, dairy-free take on classic comfort food, featuring a rich, spiced gravy made with fresh soy milk and pressed tofu.'},
]
function Header({cartCount,onCart}:{cartCount:number;onCart:()=>void}) {
 const [open,setOpen]=useState(false)
 const links=[['Home','/'],['Shop','/shop'],['About Us','/about'],['Nutrition','/nutrition'],['Recipes','/recipes'],['Contact Us','/contact'],['Blog','/blog']]
 return <header className="header glass">
  <Link to="/" className="brand" onClick={()=>setOpen(false)}><img src="/images/vfit-logo.png" alt="V-FIT logo"/><span>V-FIT</span></Link>
  <nav id="site-navigation" aria-label="Main navigation" className={open?'nav open':'nav'}>{links.map(([label,path])=><NavLink key={path} to={path} onClick={()=>setOpen(false)}>{label}</NavLink>)}</nav>
  <div className="header-actions"><button className="bag-button" onClick={onCart} aria-label="Open shopping bag"><ShoppingBag size={19}/><span>Bag</span>{cartCount>0&&<b>{cartCount}</b>}</button><button className="menu-button" onClick={()=>setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="site-navigation"><span className="menu-icon" aria-hidden="true"><Menu/><X/></span></button></div>
 </header>
}
function Footer({onCookies}:{onCookies:()=>void}){return <footer className="footer"><div className="footer-top"><div><div className="footer-logo">V-FIT<span>.</span></div><p>We crafted clean-label protein.</p></div><div className="footer-column"><small>EXPLORE</small><Link to="/shop">Shop all</Link><Link to="/about">About us</Link><Link to="/nutrition">Nutrition</Link><Link to="/recipes">Recipes</Link></div><div className="footer-column"><small>CONNECT</small><a href="mailto:officialvfitin@gmail.com">Email V-FIT ↗</a><a href="tel:+918542842240">+91 8542842240</a><BusinessDetails/><GrievanceDetails/></div><nav className="footer-column" aria-label="Store policies"><small>STORE POLICIES</small>{legalLinks.map(([url,label])=><Link key={url} to={url}>{label}</Link>)}<button type="button" className="cookie-settings" onClick={onCookies}>Cookie preferences</button></nav></div><div className="footer-bottom"><span>© 2026 V FIT-Pure plant-based protein.</span><nav aria-label="V-FIT social media" style={{ display: 'flex', gap: 8 }}>
  <a href="https://www.linkedin.com/company/veganfiit/" aria-label="V-FIT on LinkedIn" style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, color: 'inherit' }}><Linkedin size={20} aria-hidden="true" /></a>
  <a href="https://www.instagram.com/_vfit_official" aria-label="V-FIT on Instagram" style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, color: 'inherit' }}><Instagram size={20} aria-hidden="true" /></a>
</nav></div></footer>}
function Label({children,light=false}:{children:string;light?:boolean}){return <div className={light?'eyebrow light':'eyebrow'}><i/>{children}</div>}
function ProductCard({ product, onAdd, onOpen }: { product: Product; onAdd: (product: Product) => void; onOpen: (product: Product) => void }) {
  const href = `/shop#product-${product.id}`
  return <article className="product-card">
    <div className="product-media">
      <a href={href} onClick={event => { event.preventDefault(); onOpen(product) }} className="product-photo" aria-label={`View ${product.name} details`}>
        <img src={product.image} alt={product.name} />
        {product.badge && <span className="product-badge glass">{product.badge}</span>}
      </a>
      <button type="button" className="quick-add" onClick={() => onAdd(product)} aria-label={`Add ${product.name} to bag`}><Plus size={19} aria-hidden="true" /></button>
    </div>
    <div className="product-info">
      <a href={href} onClick={event => { event.preventDefault(); onOpen(product) }}><h3>{product.name}</h3></a>
      <strong>{product.packOptions ? 'From ' : ''}₹{product.price.toFixed(2)}</strong>
    </div>
  </article>
}
function Home({onAdd,onOpen}:{onAdd:(p:Product)=>void;onOpen:(p:Product)=>void}){return <>
 <div className="food-scene"><section className="hero"><div className="hero-copy"><Label>PURE PLANT-BASED NUTRITION</Label><h1>Pure Plant-Based<br/><em>Nutrition</em></h1><p>Tofu, soy milk, peanut butter and plant-based thandai for everyday meals.</p><div className="hero-buttons"><Link className="button primary motion-cta" to="/shop"><span className="cta-roll"><span>Shop the range</span><span aria-hidden="true">Shop the range</span></span><ArrowUpRight size={17} aria-hidden="true"/></Link><Link className="button ghost" to="/about">Our story</Link></div><div className="hero-footnote"><span>01 — REAL FOOD, REAL SIMPLE</span><span>VARANASI · INDIA</span></div></div><FoodGallery openProduct={id=>onOpen(products.find(p=>p.id===id)!)}/><a className="hero-scroll" href="#intro"><ArrowDown size={15}/> SCROLL TO DISCOVER</a></section></div>
 <section className="intro-section" id="intro"><div className="intro-label"><Label>OUR CORE PHILOSOPHY</Label><span>PURE PLANT-BASED NUTRITION</span></div><div className="intro-copy"><h2>Clean-label protein<br/><em>made in Varanasi.</em></h2><p>Daily nutrition should be pure, sustainable, and deeply connected to local tastes. Every block of tofu and bottle of soy milk is made fresh in Varanasi using premium ingredients.</p><Link className="text-link" to="/about">Our Story <ArrowUpRight size={16}/></Link></div><div className="intro-orbit">V</div></section>
 <section className="shop-preview section-wrap"><div className="section-heading"><div><Label>THE V-FIT COLLECTION</Label><h2>Loved by active families.<br/><em>V-FIT favourites.</em></h2></div><Link className="text-link" to="/shop">Explore all products <ArrowUpRight size={16}/></Link></div><div className="product-grid home-grid">{[1,2,3,4].map(id=>products.find(p=>p.id===id)!).map(p=><ProductCard key={p.id} product={p} onAdd={onAdd} onOpen={onOpen}/>)}</div></section>
 <section className="statement"><div className="statement-image"/><div className="statement-content"><Label light>READY FOR CLEAN PROTEIN?</Label><h2>Ready for clean<br/><em>protein?</em></h2><p>Explore V-FIT tofu, soy milk and peanut butter.</p><Link className="button light-button" to="/nutrition">Shop the Collection <ArrowUpRight size={16}/></Link></div><div className="statement-glass glass">A LITTLE MORE<br/><b>PLANT POWER</b><span>IN EVERYDAY LIFE</span></div></section>
 <section className="journal section-wrap"><div className="section-heading"><div><Label>RECIPES</Label><h2>From the V-FIT kitchen</h2></div><Link className="text-link" to="/recipes">See recipes <ArrowUpRight size={16}/></Link></div><div className="journal-grid">{recipes.map((r,i)=><Link to="/recipes" className="journal-card" key={r.title}><div><img src={r.image} alt={r.title}/><span className="journal-number">0{i+1}</span><b><ArrowUpRight/></b></div><small>{r.tag}</small><h3>{r.title}</h3></Link>)}</div></section>
 <section className="closing"><Label light>MAKE SPACE FOR GOOD FOOD</Label><h2>Find your<br/><em>feel-good food.</em></h2><Link className="button primary" to="/shop">Shop V-FIT <ArrowUpRight size={17}/></Link></section>
 </>}
function Shop({onAdd,onOpen}:{onAdd:(p:Product)=>void;onOpen:(p:Product)=>void}){const [sort,setSort]=useState('featured');const [category,setCategory]=useState('All');const categories=['All','Peanut Butter','Tofu','Plant Milk','Beverages'];const filtered=useMemo(()=>{let list=products.filter(p=>p.id!==3).filter(p=>category==='All'||p.category===category);if(sort==='low')list=[...list].sort((a,b)=>a.price-b.price);if(sort==='high')list=[...list].sort((a,b)=>b.price-a.price);if(sort==='az')list=[...list].sort((a,b)=>a.name.localeCompare(b.name));return list},[sort,category]);return <><section className="shop-hero page-hero"><Label>THE COMPLETE V-FIT CATALOGUE</Label><h1>Find your<br/><em>everyday good.</em></h1><p>V-FIT plant-based favourites, made for real life. Find your next pantry staple.</p><div className="shop-hero-bottom"><span>04 COLLECTIONS</span><span>VARANASI, INDIA</span></div></section><section className="catalog-section section-wrap"><div className="catalog-toolbar"><div className="category-pills">{categories.map(c=><button className={category===c?'active':''} aria-pressed={category===c} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div><label>Sort by <span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="az">Name: A–Z</option></select><ChevronDown size={14}/></span></label></div><div className="product-grid catalog-grid">{filtered.map(p=><div id={`product-${p.id}`} key={p.id}><ProductCard product={p} onAdd={onAdd} onOpen={onOpen}/></div>)}</div><div className="catalog-bottom"><span>{filtered.length} PRODUCTS AVAILABLE TO ORDER</span><span>MADE FOR EVERYDAY / V-FIT</span></div></section></>}
function PageHero({label,title,copy,image,alt}:{label:string;title:ReactNode;copy:string;image:string;alt:string}){return <section className="page-hero"><Label>{label}</Label><h1>{title}</h1><p>{copy}</p><div className="page-hero-image"><img src={image} alt={alt}/></div></section>}
function About() {
  const values = [
    ['Compassion', 'We care deeply about people, animals and the planet, making choices that promote kindness in every bite.'],
    ['Integrity', 'We stay honest and transparent about our ingredients, processes and promises, without taking shortcuts.'],
    ['Devotion', 'We put dedication and passion into everything we create, with a commitment to supporting your health and fitness journey.'],
    ['Quality', 'From sourcing raw ingredients to final packaging, we focus on maintaining strict manufacturing standards and delivering fresh, nutritious products.'],
    ['Sustainability', 'We focus on plant-based alternatives with the aim of reducing our environmental footprint and protecting nature for future generations.'],
    ['Trustworthiness', 'Trust is the foundation of V FIT. We aim to earn and keep the confidence of households across India, one product at a time.'],
  ]
  return <>
    <PageHero label="ABOUT US" title={<>Fit for you.<br/><em>Fit for life.</em></>} copy="V FIT brings together great taste, plant-based nutrition and care for our planet." image="/images/fresh-tofu.jpg" alt="Fresh tofu pieces"/>
    <section className="section-wrap brand-story">
      <div className="brand-introduction">
        <h2>Welcome to V FIT</h2>
        <div>
          <p>We specialize in manufacturing high-quality peanut butter and soy-based tofu for health-conscious individuals, fitness enthusiasts and families looking for wholesome everyday alternatives.</p>
          <p>Every jar and block we make reflects our belief that eating well shouldn’t come at the expense of nature. By focusing on honest, plant-powered ingredients, we make it easy to include plant protein in your daily meals.</p>
        </div>
      </div>
      <div className="brand-purpose">
        <article><h2>Our mission</h2><p>To become one of the most trusted plant-based nutrition brands across India within the next three years, earning that trust through consistent quality, transparency and products our customers can rely on every day.</p></article>
        <article><h2>Our vision</h2><p>To create delicious, vegan-friendly alternatives that nourish people while supporting and protecting nature for a healthier, more sustainable future.</p></article>
      </div>
      <h2>Our core values</h2>
      <div className="brand-values">{values.map(([name, copy]) => <article key={name}><h3>{name}</h3><p>{copy}</p></article>)}</div>
      <div className="brand-join">
        <h2>Join the V FIT movement</h2>
        <p>Whether you’re blending a post-workout smoothie, whipping up a quick stir-fry or upgrading your family’s pantry, V FIT is here to support your journey.</p>
        <p>Explore our products or reach out to us at <a href="mailto:officialvfitin@gmail.com">officialvfitin@gmail.com</a> or <a href="tel:+918542842240">+91 8542842240</a> to learn more, partner with us or place an order.</p>
        <Link className="button primary" to="/shop">Explore our products <ArrowUpRight size={16}/></Link>
      </div>
    </section>
  </>
}
function Nutrition(){return <><PageHero label="PRODUCT INFORMATION" title={<>Know what’s<br/><em>in your food.</em></>} copy="Use the information on each product label to compare ingredients, nutrition, allergens and storage instructions." image="/images/almond-milk.jpg" alt="Almond milk"/><section className="nutrition-content section-wrap"><h2>Read the label</h2><div className="nutrition-list"><article><div><h3>Ingredients and allergens</h3><p>Check the individual pack for ingredients, allergens and cross-contact warnings. If you have an allergy, ask V-FIT for the current label before ordering.</p></div></article><article><div><h3>Storage</h3><p>Follow the temperature, use-by and after-opening instructions printed on your pack.</p></div></article></div></section></>}
const recipeCollections = [
  {
    title: 'Peanut butter recipes',
    id: 'peanut-butter-recipes',
    recipes: [
      {
        title: 'Creamy banana peanut butter smoothie',
        occasion: 'Post-workout fuel',
        ingredients: ['2 tbsp V FIT peanut butter', '1 ripe banana', '1 cup almond, soy or oat milk', '1 tsp chia seeds', 'A pinch of cinnamon', 'Ice cubes'],
        method: 'Blend all the ingredients until smooth and frothy. Serve chilled for a quick breakfast or post-workout drink.',
      },
      {
        title: 'No-bake peanut butter and oat energy bites',
        occasion: 'Quick snack',
        ingredients: ['1 cup rolled oats', '½ cup V FIT peanut butter', '¼ cup dates, blended into a paste, or maple syrup', '2 tbsp flaxseeds', 'A pinch of salt'],
        method: 'Mix everything in a bowl until it forms a sticky dough. Roll into bite-sized balls or laddoos and refrigerate for 30 minutes to set.',
      },
      {
        title: 'Thai-style peanut butter noodles',
        occasion: '15-minute dinner',
        ingredients: ['Cooked whole-wheat or rice noodles', '2 tbsp V FIT peanut butter', '1 tbsp soy sauce', '1 tsp ginger-garlic paste', 'Lime juice and chilli flakes', 'Warm water, to thin the sauce', 'Sliced carrots and bell peppers', 'Crushed peanuts, to garnish'],
        method: 'Whisk the peanut butter, soy sauce, ginger-garlic paste, lime juice, chilli flakes and warm water into a creamy sauce. Toss with hot noodles and sautéed vegetables, then garnish with crushed peanuts.',
      },
      {
        title: 'Peanut butter oats bowl',
        occasion: 'Wholesome breakfast',
        ingredients: ['½ cup rolled oats', '1 cup water or plant milk', '1½ tbsp V FIT peanut butter', 'Sliced apple or banana', 'Pumpkin seeds', 'A dash of cardamom'],
        method: 'Cook the oats in water or plant milk until creamy. Swirl in the peanut butter while warm and top with fresh fruit, pumpkin seeds and cardamom.',
      },
      {
        title: 'Roasted chickpea salad with peanut butter dressing',
        occasion: 'Savoury twist',
        ingredients: ['2 tbsp V FIT peanut butter', '1 tbsp lemon juice', '1 tsp cumin powder', '½ tsp black pepper', 'Warm water and salt to taste', 'Roasted chickpeas, cucumber, tomatoes and fresh greens'],
        method: 'Whisk the peanut butter, lemon juice, cumin, pepper, warm water and salt until smooth. Drizzle over the roasted chickpeas, cucumber, tomatoes and fresh greens.',
      },
    ],
  },
  {
    title: 'Tofu recipes',
    id: 'tofu-recipes',
    recipes: [
      {
        title: 'Tofu bhurji',
        occasion: 'Indian everyday classic',
        ingredients: ['200 g V FIT tofu, crumbled', '1 chopped onion', '1 chopped tomato', '1 green chilli', '½ tsp turmeric', '½ tsp cumin seeds', '1 tsp garam masala', 'Coriander leaves, oil and salt'],
        method: 'Heat the oil and let the cumin seeds splutter. Sauté the onion and chilli until golden. Add the tomato and spices, cook until soft, then stir in the crumbled tofu. Cook for 5–6 minutes and garnish with fresh coriander.',
      },
      {
        title: 'Crispy kadai tofu',
        occasion: 'Dinner favourite',
        ingredients: ['200 g V FIT tofu, cubed and lightly pan-fried', '1 diced onion', '1 diced capsicum', '2 puréed tomatoes', '1 tbsp ginger-garlic paste', 'Coriander seeds, red chilli powder and garam masala', 'Oil and salt'],
        method: 'Sauté the ginger-garlic paste and tomato purée in oil with the spices until the oil separates. Add the diced onion, capsicum and crispy tofu cubes. Simmer for 4–5 minutes and serve hot with roti or rice.',
      },
      {
        title: 'Honey-free chilli garlic tofu stir-fry',
        occasion: 'Quick and bold',
        ingredients: ['200 g V FIT tofu, cubed', '1 tbsp cornstarch', '2 tbsp soy sauce', '1 tbsp chilli sauce', 'Minced garlic', 'Spring onions and sesame seeds', 'Oil for pan-searing'],
        method: 'Coat the tofu cubes lightly in cornstarch and pan-sear in oil until golden. In the same pan, combine the garlic, soy sauce, chilli sauce and a splash of water. Add the tofu, toss to coat evenly and top with spring onions and sesame seeds.',
      },
      {
        title: 'Vegan tofu tikka skewers',
        occasion: 'Party and grill special',
        ingredients: ['200 g V FIT tofu, pressed and cubed', '½ cup plant-based curd or thick cashew paste', '1 tsp turmeric', '1 tsp Kashmiri red chilli powder', '1 tsp chaat masala', '1 tbsp besan (gram flour)', 'Lemon juice and salt', 'Bell peppers and onions', 'Mint chutney, to serve'],
        method: 'Mix the plant-based curd with the spices, besan, lemon juice and salt. Marinate the tofu, bell peppers and onions for 30 minutes. Thread onto skewers and grill on a tawa or cook in an air fryer or oven until lightly charred at the edges. Serve with mint chutney.',
      },
      {
        title: 'Palak tofu (spinach and tofu curry)',
        occasion: 'Everyday classic',
        ingredients: ['200 g V FIT tofu, cubed', '2 cups blanched spinach, puréed', '1 onion', '2 cloves garlic', '½ tsp cumin seeds', '½ tsp garam masala', 'Salt and oil'],
        method: 'Sauté the cumin seeds, garlic and onion in oil until soft. Pour in the spinach purée, add the spices and salt, and simmer for 5 minutes. Gently fold in the tofu cubes, cook for another 3 minutes and serve warm.',
      },
    ],
  },
]
function Recipes() {
  return <>
    <PageHero label="RECIPES" title={<>Plant-based<br/><em>recipes.</em></>} copy="Ten ways to cook with V FIT peanut butter and tofu, from quick breakfasts to family dinners." image="/images/tofu-bhurji.jpg" alt="Spiced tofu bhurji"/>
    <div className="section-wrap recipe-collection">
      <nav className="recipe-jumps" aria-label="Recipe collections">{recipeCollections.map(group => <a className="button ghost" href={'#' + group.id} key={group.id}>{group.title}<ArrowDown size={16}/></a>)}</nav>
      {recipeCollections.map(group => <section className="recipe-group" id={group.id} key={group.id}>
        <h2>{group.title}</h2>
        <div className="recipe-cards">{group.recipes.map(recipe => <article className="recipe-card" key={recipe.title}>
          <p className="recipe-occasion">{recipe.occasion}</p>
          <h3>{recipe.title}</h3>
          <h4>Ingredients</h4>
          <ul>{recipe.ingredients.map(ingredient => <li key={ingredient}>{ingredient}</li>)}</ul>
          <h4>Method</h4>
          <p>{recipe.method}</p>
        </article>)}</div>
      </section>)}
      <Link className="button primary" to="/shop">Shop V FIT ingredients <ArrowUpRight size={16}/></Link>
    </div>
  </>
}
function Contact(){return <><section className="contact-hero"><Label light>PARTNER WITH US</Label><h1>Varanasi-crafted<br/><em>nutrition inquiries.</em></h1><p>Whether you are looking to secure bulk orders of fresh tofu, stock our plant milks, or partner with us in Uttar Pradesh, our team is ready to assist.</p></section><section className="contact-content section-wrap"><div><Label>GET IN TOUCH</Label><h2>Let's make<br/>something <em>good.</em></h2></div><div className="contact-links"><a href="mailto:officialvfitin@gmail.com"><span>EMAIL</span>officialvfitin@gmail.com <ArrowUpRight/></a><a href="tel:+918542842240"><span>PHONE</span>+91 8542842240 <ArrowUpRight/></a><div><span>LOCATION</span>Varanasi, Uttar Pradesh, India</div><div className="contact-extra"><span>PARTNER WITH US</span>We supply fresh tofu, soy milk, and vegan Thandai across major cities in Uttar Pradesh. Retailers and distributors can request cold-chain logistics details. Collaborate with V Fit to introduce plant-based options to your gym, cafe, or school. We offer custom packaging and bulk pricing models.</div><div className="contact-extra"><span>WHATSAPP</span>Connect directly with our support team on WhatsApp for quick, real-time assistance regarding local delivery schedules and stock availability in Varanasi.</div></div></section></>}
const blogArticles=[{id:1,title:'Cooking with Soya Tofu in Varanasi',date:'7/29/2026',read:'2 min read',image:'/images/fresh-tofu.jpg',intro:'Soya tofu is a versatile, plant-based alternative to paneer that fits naturally into everyday Indian cooking. Its mild flavour makes it easy to use in familiar dishes while offering a dairy-free option for people exploring plant-based meals.',paragraphs:['Tofu can be added to curries, bhurji, wraps, salads and stir-fries. It absorbs spices and marinades well, so it works with traditional Indian flavours as easily as it does in modern recipes.','For a simple meal, crumble tofu with onion, tomato, turmeric and coriander to make a quick bhurji. You can also cube it, lightly season it and add it to a vegetable stir-fry or curry.','V-FIT makes fresh tofu in Varanasi for people looking for a convenient plant-based ingredient. Choose the preparation and seasoning that suit your meal, and keep it refrigerated according to the product label.'],closing:'Bring a little more plant-based variety to your everyday meals with V-FIT tofu.'},{id:2,title:'Ways to Use Unsweetened Soya Milk',date:'7/29/2026',read:'2 min read',image:'/images/soy-pour-hero.jpg',intro:'Soya milk is a familiar, versatile plant-based drink made from soybeans. Its neutral taste makes it easy to enjoy on its own or use in everyday drinks, breakfast bowls and recipes.',paragraphs:['Pour chilled soya milk over cereal, blend it into a smoothie, or add it to tea and coffee. It can also be used in cooking when you want a dairy-free milk alternative.','Soy is known for providing plant protein. If you are comparing products, check the ingredient list, nutrition panel and serving information so you can choose the option that suits your dietary needs.','V-FIT Unsweetened Soy Milk is made for everyday use without added sweetness. Keep the pack stored as directed and refrigerate after opening, following the label instructions.'],closing:'Make V-FIT Unsweetened Soy Milk part of your daily routine, from breakfast to your favourite recipes.'}]
function Blog(){const [active,setActive]=useState<number|null>(null);const article=blogArticles.find(a=>a.id===active);return <><section className="blog-page section-wrap"><h1>Blog</h1><div className="blog-grid">{blogArticles.map(a=><article className="blog-card" key={a.id}><button className="blog-card-image" onClick={()=>setActive(a.id)} aria-label={`Read ${a.title}`}><img src={a.image} alt={a.id===1?'Fresh soya tofu pieces':'A bowl of soya milk with soybeans'}/></button><h2>{a.title}</h2><p className="blog-meta">{a.date} · {a.read}</p><p>{a.intro}</p><button className="blog-read-more" onClick={()=>setActive(a.id)}>Read article <ArrowUpRight size={15}/></button></article>)}</div></section>{article&&<div className="blog-detail-backdrop" onClick={()=>setActive(null)}><article className="blog-detail-panel" role="dialog" aria-modal="true" aria-label={article.title} onClick={e=>e.stopPropagation()}><button className="blog-detail-close" onClick={()=>setActive(null)} aria-label="Close article"><X size={20}/></button><img src={article.image} alt={article.id===1?'Fresh tofu pieces':'Soya milk and soybeans'}/><div className="blog-detail-content"><h2>{article.title}</h2><p className="blog-meta">{article.date} · {article.read}</p><p>{article.intro}</p>{article.paragraphs.map((p,i)=><p key={i}>{p}</p>)}<p>{article.closing}</p></div></article></div>}</>}
type CartItem={key:string;product:Product;packSize?:string;unitPrice:number}
function ProductDetail({product,onClose,onAdd,onOpen}:{product:Product;onClose:()=>void;onOpen:(p:Product)=>void;onAdd:(p:Product,quantity:number,pack?:PackOption)=>void}){const [viewer,setViewer]=useState(false);const jar=jars.find(j=>j.id===product.jarId);const [quantity,setQuantity]=useState(1);const [selectedPack,setSelectedPack]=useState<PackOption|undefined>(product.packOptions?.[0]);const currentPrice=selectedPack?.price??product.price;return <><div className="product-detail-backdrop" onClick={onClose}><section className="product-detail-panel" role="dialog" aria-modal="true" aria-label={`${product.name} details`} onClick={e=>e.stopPropagation()}><button className="product-detail-close" onClick={onClose} aria-label="Close product details"><X size={20}/></button><div className="product-detail-image"><img src={product.image} alt={product.name}/></div><div className="product-detail-copy"><h2>{product.name}</h2><strong className="product-detail-price">₹{currentPrice.toFixed(2)}</strong><h3>{product.subtitle}</h3>{product.packOptions&&<div className="pack-options"><span>Choose pack size</span><div>{product.packOptions.map(option=><button type="button" key={option.label} className={selectedPack?.label===option.label?'selected':''} onClick={()=>setSelectedPack(option)}><b>{option.label}</b><small>₹{option.price}</small></button>)}</div></div>}<div className="product-detail-actions"><div className="product-detail-quantity"><button onClick={()=>setQuantity(q=>Math.max(1,q-1))} aria-label="Decrease quantity"><Minus size={15}/></button><span>{quantity}</span><button onClick={()=>setQuantity(q=>q+1)} aria-label="Increase quantity"><Plus size={15}/></button></div><button className="button primary product-detail-add" onClick={()=>onAdd(product,quantity,selectedPack)}>Add to bag <ArrowUpRight size={16}/></button></div>{jar&&<button type="button" className="button ghost jar-detail-link" onClick={()=>setViewer(true)}>Rotate jar &amp; read label</button>}{product.id===2&&<button type="button" className="jar-related" onClick={()=>onOpen(products.find(p=>p.id===3)!)}>Looking for Dark Chocolate? View product</button>}<p className="product-detail-description">{product.description}</p></div></section></div>{viewer&&jar&&<JarViewer jar={jar} onClose={()=>setViewer(false)}/>}</>}
function CartDrawer({items,onClose,onChange}:{items:CartItem[];onClose:()=>void;onChange:(key:string,delta:number)=>void}){const counts=items.reduce((m,item)=>{m[item.key]=(m[item.key]||0)+1;return m},{} as Record<string,number>);const {subtotal,delivery,total}=cartTotals(items);const grouped=Object.entries(counts).map(([key,count])=>({key,count,item:items.find(i=>i.key===key)!}));return <div className="drawer-backdrop" onClick={onClose}><aside className="cart-drawer glass" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><h2>Shopping bag <span>({items.length})</span></h2></div><button onClick={onClose}><X/></button></div>{items.length===0?<div className="cart-empty"><ShoppingBag size={34}/><h3>Your bag is taking a breather.</h3><p>Add something good from the V-FIT collection.</p><button className="button primary" onClick={onClose}>Continue shopping</button></div>:<><div className="cart-items">{grouped.map(({key,count,item})=><div className="cart-row" key={key}><img src={item.product.image} alt={item.product.name}/><div><h3>{item.product.name}</h3>{item.packSize&&<p className="cart-pack-size">{item.packSize} pack</p>}<b>₹{item.unitPrice.toFixed(2)}</b><div className="quantity"><button onClick={()=>onChange(key,-1)}><Minus size={12}/></button><span>{count}</span><button onClick={()=>onChange(key,1)}><Plus size={12}/></button></div></div></div>)}</div><div className="cart-total"><div className="cart-price-row"><span>Subtotal</span><b>₹{subtotal.toFixed(2)}</b></div><div className="cart-price-row"><span>Delivery</span><b>{delivery===0?'FREE':`₹${delivery.toFixed(2)}`}</b></div><p className="delivery-note">{subtotal<499?'A delivery charge of ₹60 applies to orders below ₹499.':'Free delivery on orders of ₹499 and above.'}</p><div className="cart-grand-total"><span>ESTIMATED TOTAL</span><b>₹{total.toFixed(2)}</b></div>{requiresVaranasiDelivery(items.map(item=>item.product.id))&&<p className="delivery-note local-delivery-note">Tofu, soy milk, almond milk and vegan thandai are only delivered to eligible PIN codes in Varanasi, Uttar Pradesh.</p>}<Link to="/checkout" onClick={onClose} className="button primary">Continue to checkout <ArrowUpRight size={16}/></Link></div></>}</aside></div>}
export default function App(){const loc=useLocation();const [cookies,setCookies]=useState(false);const [cart,setCart]=useState<CartItem[]>([]);const [drawer,setDrawer]=useState(false);const [selectedProduct,setSelectedProduct]=useState<Product|null>(null);const add=(p:Product,quantity=1,pack?:PackOption)=>{const selectedPack=pack??p.packOptions?.[0];const packSize=selectedPack?.label;const unitPrice=selectedPack?.price??p.price;const key=`${p.id}-${packSize??'standard'}`;setCart(c=>[...c,...Array.from({length:quantity},()=>({key,product:p,packSize,unitPrice}))]);setDrawer(true)};const change=(key:string,d:number)=>setCart(c=>{const i=c.findIndex(item=>item.key===key);if(d>0){if(i<0)return c;return [...c,c[i]]}if(i<0)return c;const n=[...c];n.splice(i,1);return n});useEffect(()=>{window.scrollTo(0,0)},[loc.pathname]);return <><Header cartCount={cart.length} onCart={()=>setDrawer(true)}/><main><Routes><Route path="/" element={<Home onAdd={add} onOpen={setSelectedProduct}/>}/><Route path="/checkout" element={<Checkout items={cart} onPaid={()=>setCart([])}/>}/><Route path="/shop" element={<Shop onAdd={add} onOpen={setSelectedProduct}/>}/><Route path="/about" element={<About/>}/><Route path="/nutrition" element={<Nutrition/>}/><Route path="/recipes" element={<Recipes/>}/><Route path="/contact" element={<Contact/>}/><Route path="/blog" element={<Blog/>}/><Route path="/privacy-policy" element={<LegalPage page="privacy"/>}/><Route path="/terms-and-conditions" element={<LegalPage page="terms"/>}/><Route path="/refund-and-cancellation" element={<LegalPage page="refund"/>}/><Route path="*" element={<Home onAdd={add} onOpen={setSelectedProduct}/>}/></Routes></main><Footer onCookies={()=>setCookies(true)}/><CookieNotice opened={cookies} onClose={()=>setCookies(false)}/>{selectedProduct&&<ProductDetail key={selectedProduct.id} product={selectedProduct} onOpen={setSelectedProduct} onClose={()=>setSelectedProduct(null)} onAdd={(p,quantity,pack)=>{setSelectedProduct(null);add(p,quantity,pack)}}/>}{drawer&&<CartDrawer items={cart} onClose={()=>setDrawer(false)} onChange={change}/>}</>}
