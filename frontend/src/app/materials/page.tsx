"use client";

import React from 'react';

export default function MaterialsPage() {
  const materials = [
    {
      id: "1",
      name: "锂电池 平衡充电b6",
      url: "https://item.taobao.com/item.htm?ali_refid=a3_430582_1006%3A1233350083%3AH%3A%2FJcUj8nWjFd3UFPYEiZgtg%3D%3D%3A27af0c91f7a7a712309f59b6cd0e2662&ali_trackid=282_27af0c91f7a7a712309f59b6cd0e2662&id=600087719118&mi_id=0000pXEptRAzH9RhK4TkrmP1p8vPhKp_uLq2_hHZH94gglc&mm_sceneid=1_0_393170199_0&priceTId=2100c80717791425679926216e0cdf&spm=a21n57.1.hoverItem.1&utparam=%7B%22aplus_abtest%22%3A%22b1de8bbc6bc6a5716f10645bbc15f05e%22%7D&xxc=ad_ztc",
    },
    {
      id: "2",
      name: "杜邦线",
      url: "https://item.taobao.com/item.htm?abbucket=10&id=726509791746&mi_id=0000rI3Y6sd0hWatOkvChksm8bEv4KtmOdkUlYKDFu0LgB0&ns=1&priceTId=2100c80417791429973361805e05ab&skuId=5038284720448&spm=a21n57.1.hoverItem.3&utparam=%7B%22aplus_abtest%22%3A%22cf02879e59a33363233629cdd33109fd%22%7D&xxc=taobaoSearch",
    },
    {
      id: "3",
      name: "22-pin 0.5mm CSI FFC Kabel",
      url: "https://detail.tmall.com/item.htm?abbucket=10&id=1007010019722&mi_id=000080zbw1JXYxeQU6GPG7cP4sF_QlM0AWWxx3nsGmg0Kqw&ns=1&priceTId=2100c89e17791441936708395e0d22&skuId=6006328201349&spm=a21n57.1.hoverItem.7&utparam=%7B%22aplus_abtest%22%3A%223834d554a97c61dd2223ce119c231e33%22%7D&xxc=taobaoSearch",
    },
    {
      id: "4",
      name: "STLINK STM32 下载器",
      url: "https://detail.tmall.com/item.htm?abbucket=10&id=581798084270&mi_id=0000UCZF5MgmYL48PSiAYEvo7eKSkwGp-PQR-IygC7blQuI&ns=1&priceTId=2100c8df17791445464105991e0ce2&skuId=4805839065526&spm=a21n57.1.hoverItem.2&utparam=%7B%22aplus_abtest%22%3A%2299917707a9af4a4b9bf119bc9cfec4b0%22%7D&xxc=taobaoSearch",
    },
    {
      id: "5",
      name: "TF卡 / MicroSD卡 /树莓派5 系统卡 64 GB",
      url: "https://item.taobao.com/item.htm?abbucket=10&id=866302040478&mi_id=00003KoHmknOHN3iJQYnJNbZ8Ix-Lbjzz4KhayrQgf3bhZs&ns=1&priceTId=2100c89217796125658941268e0cdf&skuId=5692555409186&spm=a21n57.1.hoverItem.3&utparam=%7B%22aplus_abtest%22%3A%2247dc2fcc4a2a7a559405a206da913b80%22%7D&xxc=taobaoSearch",
    },
  ];

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <h1 style={{ color: '#111827', fontSize: '2rem', marginBottom: '1.5rem' }}>Materials List</h1>
      <ul style={{ listStyleType: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {materials.map((item) => (
          <li key={item.id} style={{ padding: '1rem', backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <span style={{ fontWeight: 'bold', marginRight: '0.5rem', color: '#6b7280' }}>({item.id})</span>
            <a 
              href={item.url} 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ color: '#2563eb', textDecoration: 'none', fontWeight: '500' }}
              onMouseOver={(e) => e.currentTarget.style.textDecoration = 'underline'}
              onMouseOut={(e) => e.currentTarget.style.textDecoration = 'none'}
            >
              {item.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
