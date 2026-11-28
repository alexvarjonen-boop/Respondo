import test from 'node:test';
import assert from 'node:assert/strict';
import { extractBusinessDocument, essentialWebsiteCandidates, essentialWebsiteProfile, extractProducts, usableWebsiteRow, sitemapPageLocations, isCrawlContentUrl } from '../website-knowledge.mjs';

const url='https://example.com/services';
const bundle=(html,source=url)=>({finalUrl:source,pageDocuments:[extractBusinessDocument(html,source)]});

test('service area and published booking link are extracted, not guessed',()=>{
  const b=bundle('<section><h2>Toimialue</h2><p>Turku, Raisio ja Naantali</p><a href="https://booking.example.org/reserve">Varaa aika</a></section>');
  const p=essentialWebsiteProfile(b);
  assert.equal(p.serviceArea,'Turku, Raisio ja Naantali');
  assert.equal(p.bookingUrl,'https://booking.example.org/reserve');
  for(const row of essentialWebsiteCandidates(b)) assert.ok(usableWebsiteRow({...row,source_type:'website'}));
  assert.equal(essentialWebsiteProfile(bundle('<a href="#">Varaa aika</a>')).bookingUrl,'');
});

test('accordion and definition list retain question context',()=>{
  const rows=essentialWebsiteCandidates(bundle('<details><summary>Can I customize my order?</summary><p>You can customize your order at no extra cost.</p></details><dl><dt>How do I order?</dt><dd>You can order directly online.</dd></dl>'));
  assert.ok(rows.some(x=>x.title==='Can I customize my order?'));
  assert.ok(rows.some(x=>x.title==='How do I order?'));
});

test('multiple public contacts retained and hidden contacts excluded',()=>{
  const rows=essentialWebsiteCandidates(bundle('<p>Contact us: info@example.com, sales@example.com</p><a hidden href="mailto:hidden@example.com">Hidden</a>'));
  assert.ok(rows.some(x=>x.answer==='sales@example.com'));
  assert.ok(rows.some(x=>x.answer==='info@example.com'));
  assert.ok(!rows.some(x=>x.answer==='hidden@example.com'));
});

test('structured product with unknown price and unavailable stock',()=>{
  const html='<script type="application/ld+json">'+JSON.stringify({'@type':'https://schema.org/Product',name:'Example product',offers:{'@type':'Offer',price:'',availability:'https://schema.org/OutOfStock'}})+'</script>';
  const [p]=extractProducts(html,'https://example.com/products/example');
  assert.ok(p);
  assert.equal(p.price,null);
  assert.equal(p.availability,'ei varastossa');
  assert.equal(p.imageUrl,'');
});

test('customer policies are available from terms pages',()=>{
  const rows=essentialWebsiteCandidates(bundle('<h1>Terms and Conditions</h1><p>Returns are accepted within 30 days.</p><p>Shipping is free for orders over 100 EUR.</p>','https://example.com/terms'));
  assert.ok(rows.some(x=>x.category==='Palautukset ja vaihdot'));
  assert.ok(rows.some(x=>x.category==='Toimitus ja seuranta'));
});

const ld=value=>'<script type="application/ld+json">'+JSON.stringify(value)+'</script>';
test('product references in a JSON-LD graph resolve without fetching external resources',()=>{
  const html=ld({'@graph':[
    {'@type':'Product',name:'Tour Putter',url:'/products/tour',offers:{'@id':'#offer'},image:{'@id':'#image'}},
    {'@id':'#offer','@type':'Offer',price:'129.90',priceCurrency:'EUR',availability:'https://schema.org/InStock'},
    {'@id':'#image','@type':'ImageObject',contentUrl:'/images/tour.jpg'}
  ]});
  const [p]=extractProducts(html,'https://shop.example/products/tour');
  assert.equal(p.price,129.90);
  assert.equal(p.currency,'EUR');
  assert.equal(p.availability,'varastossa');
  assert.equal(p.imageUrl,'https://shop.example/images/tour.jpg');
});
test('category item lists discover products with actual destinations, not category links',()=>{
  const html=ld({'@type':'ItemList',itemListElement:[
    {'@type':'ListItem',item:{'@type':'Product',name:'Black Putter',url:'/products/black',offers:{price:150,priceCurrency:'EUR'}}},
    {'@type':'ListItem',item:{'@type':'Product',name:'Unknown destination',offers:{price:1,priceCurrency:'EUR'}}},
    {'@type':'ListItem',item:{'@type':'Product',name:'Unsafe destination',url:'javascript:alert(1)',offers:{price:2,priceCurrency:'EUR'}}}
  ]});
  const products=extractProducts(html,'https://shop.example/collection');
  assert.deepEqual(products.map(p=>[p.name,p.url,p.price]),[['Black Putter','https://shop.example/products/black',150]]);
});
test('mixed currencies never produce a misleading product price',()=>{
  const [p]=extractProducts(ld({'@type':'Product',name:'Example',offers:[{price:100,priceCurrency:'EUR'},{price:20,priceCurrency:'USD'}]}),'https://shop.example/products/example');
  assert.equal(p.price,null);
  assert.equal(p.maxPrice,null);
  assert.equal(p.currency,'');
});
test('explicit product metadata preserves products with unlisted prices',()=>{
  const [p]=extractProducts('<meta property="og:type" content="product"><meta property="og:title" content="Custom table"><meta property="og:url" content="/products/table">','https://shop.example/products/table');
  assert.equal(p.name,'Custom table');
  assert.equal(p.price,null);
  assert.equal(p.url,'https://shop.example/products/table');
});
test('sitemaps read direct loc after other elements and CDATA but exclude image loc',()=>{
  const xml='<urlset><url><lastmod>2026-01-01</lastmod><image:image><image:loc>https://shop.example/image.jpg</image:loc></image:image><loc><![CDATA[https://shop.example/products/a?x=1&y=2]]></loc></url><url><loc>https://shop.example/products/b?x=1&amp;y=2</loc></url></urlset>';
  assert.deepEqual(sitemapPageLocations(xml),{index:false,locations:['https://shop.example/products/a?x=1&y=2','https://shop.example/products/b?x=1&y=2']});
  assert.deepEqual(sitemapPageLocations('<sitemapindex><sitemap><lastmod>2026-01-01</lastmod><loc>https://shop.example/products.xml.gz</loc></sitemap></sitemapindex>'),{index:true,locations:['https://shop.example/products.xml.gz']});
});
test('cyclic JSON-LD references terminate and do not invent prices',()=>{
  const html=ld({'@graph':[{'@type':'Product',name:'Custom item',offers:{'@id':'#offer'}},{'@id':'#offer','@type':'AggregateOffer',offers:[{'@id':'#offer'}]}]});
  assert.equal(extractProducts(html,'https://shop.example/products/custom')[0].price,null);
});

test('crawler ignores cart mutations and listing filter permutations without losing product variants',()=>{
  const base='https://shop.example';
  for(const path of ['/shop?add-to-cart=123','/?wc-ajax=add_to_cart','/cart?remove_item=abc','/collections/all?sort_by=price-ascending','/shop?filter_color=black','/collections/all?filter.v.option.color=Blue','/product-category/shoes?min_price=20']){
    assert.equal(isCrawlContentUrl(base+path),false,path);
  }
  for(const path of ['/collections/all?page=2','/shop?product_id=123','/collections/shoes/products/loafer?variant=42','/products/loafer?locale=sv','/shop?lang=fi','/products/example?filter_color=black']){
    assert.equal(isCrawlContentUrl(base+path),true,path);
  }
});
