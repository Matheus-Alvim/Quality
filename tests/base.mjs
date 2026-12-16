import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {version} from '../dist/version.js'
test('versão do produto',()=>assert.equal(version,'1.0.0'))
test('integração HTML e módulo compilado',()=>{assert.match(readFileSync('dist/index.html','utf8'),/src="app.js"/);assert.match(readFileSync('dist/app.js','utf8'),/version.js/)})
