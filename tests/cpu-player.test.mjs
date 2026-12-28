import assert from 'node:assert/strict';
import {CPU_ENABLED,chooseCpuAction} from '../cpu-player.mjs';
assert.equal(CPU_ENABLED,true);
const p={cash:100000,reserve:30000};
const pass={id:'pass',kind:'pass',legal:true};
const buy={id:'buy',kind:'buy',legal:true,cashCost:40000,annualIncome:6000,annualCost:1000};
assert.equal(chooseCpuAction(p,[pass,buy]),'buy');
assert.equal(chooseCpuAction(p,[pass,{...buy,cashCost:80000}]),'pass');
assert.equal(chooseCpuAction(p,[pass,{...buy,legal:false}]),'pass');
assert.equal(chooseCpuAction(p,[]),null);
assert.equal(chooseCpuAction(p,[{id:'roll',kind:'roll',legal:true,required:true},buy]),'roll');
assert.equal(chooseCpuAction(p,[pass,{...buy,cashCost:-1}]),'pass');
assert.equal(chooseCpuAction(p,[{...buy,cashCost:1},{id:'roll',kind:'roll',legal:true,required:true}]),'roll');
// New games budget against actual obligations, compare total returns, and
// avoid investments whose cash flow cannot cover repayments.
const smart={cash:100000,reserve:12000,smart:true,horizon:8};
const training={id:'train',kind:'training',legal:true,cashCost:2000,annualIncome:5000,delay:1};
const vacant={id:'land',kind:'buy',legal:true,cashCost:70000,annualIncome:7000,equity:65000,delay:1};
assert.equal(chooseCpuAction(smart,[pass,training]),'train');
assert.equal(chooseCpuAction(smart,[pass,vacant]),'land');
assert.equal(chooseCpuAction({...smart,horizon:1},[pass,training]),'pass');
assert.equal(chooseCpuAction({...smart,reserve:35000},[pass,vacant]),'pass');
assert.equal(chooseCpuAction(smart,[pass,{...vacant,financed:true,annualRepayment:6500}]),'pass');
assert.equal(chooseCpuAction(smart,[pass,{...vacant,annualIncome:-2500}]),'pass');
assert.equal(chooseCpuAction(smart,[pass,{...training,cashCost:0}]),'train');
