const test=require('node:test'),assert=require('node:assert/strict');
const {storeSlug}=require('../lib/store-slug.ts');
test('store URLs are derived from names rather than a store registry',()=>{
 assert.equal(storeSlug('Form & Function'),'form-and-function');
 assert.equal(storeSlug('  New Café / Studio!  '),'new-cafe-studio');
 assert.equal(storeSlug('A third brand'),'a-third-brand');
});
test('empty, non-Latin and unusually long names produce a bounded URL segment',()=>{
 assert.equal(storeSlug('!!!'),'store');
 assert.equal(storeSlug('東京'),'store');
 assert(storeSlug('a'.repeat(200)).length<=80);
 assert(!storeSlug('a'.repeat(79)+' b').endsWith('-'));
});
