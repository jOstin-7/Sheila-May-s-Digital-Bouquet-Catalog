-- Run once on a database that was set up before the shop's real details were known.
-- It only replaces the old placeholder values, so anything staff typed themselves is kept.
UPDATE Shop_Info SET Messenger = 'facebook.com/FreshBlossomsLaguna'
 WHERE Shop_ID = 1 AND Messenger IN ('', 'facebook.com/sheilamaysblossoms');
UPDATE Shop_Info SET Store_Hours = '9:00 AM – 6:00 PM'
 WHERE Shop_ID = 1 AND Store_Hours = '';
