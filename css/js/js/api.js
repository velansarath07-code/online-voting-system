/**
 * VoteManager Pro - Unified Backend & Offline API Client
 * Seamlessly communicates with the Python REST API Backend (http://localhost:5000),
 * with graceful fallback to browser localStorage if offline.
 */
'use strict';
(function(window) {
  var API_BASE = (window.location.protocol.startsWith('http'))
    ? window.location.origin
    : 'http://localhost:5000';
  var isBackendOnline = false;
  // Health ping check
  async function checkServer() {
    try {
      var res = await fetch(API_BASE + '/api/health', { method: 'GET', signal: AbortSignal.timeout(2000) });
      if (res.ok) {
        isBackendOnline = true;
        return true;
      }
    } catch(e) {
      isBackendOnline = false;
    }
    return false;
  }
  // Auto ping on load
  checkServer();
  var VoteAPI = {
    getBaseUrl: function() {
      return API_BASE;
    },
