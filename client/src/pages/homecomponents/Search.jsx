import React from 'react';

function Search({ searchKey, setSearchKey }) {
    return (
        <div className="user-search-area">
            <input
                type="text"
                className="user-search-text"
                placeholder="Search people or messages..."
                value={searchKey}
                onChange={(e) => setSearchKey(e.target.value)}
            />
            {searchKey ? (
                <i 
                    className="fa-solid fa-xmark user-search-btn" 
                    style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                    onClick={() => setSearchKey('')}
                    title="Clear search"
                ></i>
            ) : (
                <i className="fa-solid fa-magnifying-glass user-search-btn"></i>
            )}
        </div>
    );
}

export default Search;
