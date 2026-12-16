import {test,expect} from '@playwright/test'
test.beforeEach(async({page})=>{
page.on('pageerror',e=>{throw e})
page.on('console',m=>{if(m.type()==='error')throw Error(m.text())})
await page.goto('/')
})
const fit=async page=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy()
for(const [width,height] of [[1440,900],[768,1024],[390,844],[360,800]])test('abertura '+width,async({page})=>{
await page.setViewportSize({width,height})
await expect(page.getByText('Quality Intelligence',{exact:true}).first()).toBeVisible()
await expect(page.locator('body')).toHaveAttribute('data-version','1.0.0')
await fit(page)
})
